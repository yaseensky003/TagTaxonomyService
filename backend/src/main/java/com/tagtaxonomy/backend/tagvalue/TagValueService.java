package com.tagtaxonomy.backend.tagvalue;

import com.tagtaxonomy.backend.tagtype.TagType;
import com.tagtaxonomy.backend.tagtype.TagTypeNotFoundException;
import com.tagtaxonomy.backend.tagtype.TagTypeRepository;
import jakarta.persistence.OptimisticLockException;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class TagValueService {

    private static final int MAX_TREE_DEPTH = 5;

    private final TagValueRepository repository;
    private final TagTypeRepository tagTypeRepository;

    public TagValueService(TagValueRepository repository, TagTypeRepository tagTypeRepository) {
        this.repository = repository;
        this.tagTypeRepository = tagTypeRepository;
    }

    public TagValueResponse create(TagValueRequest request) {
        TagType tagType = tagTypeRepository.findById(request.tagTypeId())
                .orElseThrow(() -> new TagTypeNotFoundException(request.tagTypeId()));

        TagValue parent = null;
        if (request.parentId() != null) {
            parent = repository.findById(request.parentId())
                    .orElseThrow(() -> new TagValueNotFoundException(request.parentId()));

            if (!parent.getTagType().getId().equals(tagType.getId())) {
                throw new IllegalArgumentException("Parent tag value does not belong to the specified tag type");
            }

            if (parent.getDepth() >= MAX_TREE_DEPTH) {
                throw new IllegalArgumentException("Maximum tree depth of " + MAX_TREE_DEPTH + " exceeded");
            }
        }

        assertNameIsAvailable(tagType, request.name(), null);
        TagValue tagValue = new TagValue(request.name().trim(), request.description(), tagType, parent);
        return TagValueResponse.from(repository.saveAndFlush(tagValue));
    }

    @Transactional(readOnly = true)
    public List<TagValueResponse> findAllByTagType(UUID tagTypeId) {
        TagType tagType = tagTypeRepository.findById(tagTypeId)
                .orElseThrow(() -> new TagTypeNotFoundException(tagTypeId));
        return repository.findByTagTypeOrderByNameAsc(tagType).stream()
                .map(TagValueResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<TagValueResponse> findRootsByTagType(UUID tagTypeId) {
        TagType tagType = tagTypeRepository.findById(tagTypeId)
                .orElseThrow(() -> new TagTypeNotFoundException(tagTypeId));
        return repository.findByTagTypeAndParentIsNullOrderByNameAsc(tagType).stream()
                .map(TagValueResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public TagValueResponse findById(UUID id) {
        return TagValueResponse.from(getRequired(id));
    }

    public TagValueResponse update(UUID id, UpdateTagValueRequest request) {
        TagValue tagValue = getRequired(id);
        if (tagValue.getVersion() != request.version()) {
            throw new OptimisticLockException("This tag value was changed by another request. Reload and try again.");
        }
        assertNameIsAvailable(tagValue.getTagType(), request.name(), id);
        tagValue.update(request.name().trim(), request.description());
        return TagValueResponse.from(repository.saveAndFlush(tagValue));
    }

    public void delete(UUID id) {
        TagValue tagValue = getRequired(id);
        deleteCascade(tagValue);
    }

    private void deleteCascade(TagValue tagValue) {
        List<TagValue> children = repository.findByParentOrderByNameAsc(tagValue);
        for (TagValue child : children) {
            deleteCascade(child);
        }
        repository.delete(tagValue);
    }

    private TagValue getRequired(UUID id) {
        return repository.findById(id)
                .orElseThrow(() -> new TagValueNotFoundException(id));
    }

    private void assertNameIsAvailable(TagType tagType, String name, UUID currentId) {
        String trimmedName = name.trim();
        boolean exists = currentId == null
                ? repository.existsByTagTypeAndNameIgnoreCase(tagType, trimmedName)
                : repository.existsByTagTypeAndNameIgnoreCaseAndIdNot(tagType, trimmedName, currentId);
        if (exists) {
            throw new DuplicateTagValueNameException(trimmedName);
        }
    }
}
