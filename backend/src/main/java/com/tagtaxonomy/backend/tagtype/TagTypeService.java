package com.tagtaxonomy.backend.tagtype;

import jakarta.persistence.OptimisticLockException;
import java.util.List;
import java.util.UUID;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class TagTypeService {

    private final TagTypeRepository repository;

    public TagTypeService(TagTypeRepository repository) {
        this.repository = repository;
    }

    public TagTypeResponse create(TagTypeRequest request) {
        assertNameIsAvailable(request.name(), null);
        TagType tagType = new TagType(
                request.name().trim(), request.description(), request.multiValue(), request.required());
        return TagTypeResponse.from(repository.saveAndFlush(tagType));
    }

    @Transactional(readOnly = true)
    public List<TagTypeResponse> findAll() {
        return repository.findAll(Sort.by("name").ascending()).stream()
                .map(TagTypeResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public TagTypeResponse findById(UUID id) {
        return TagTypeResponse.from(getRequired(id));
    }

    public TagTypeResponse update(UUID id, UpdateTagTypeRequest request) {
        TagType tagType = getRequired(id);
        if (tagType.getVersion() != request.version()) {
            throw new OptimisticLockException("This tag type was changed by another request. Reload and try again.");
        }
        assertNameIsAvailable(request.name(), id);
        tagType.update(request.name().trim(), request.description(), request.multiValue(), request.required());
        return TagTypeResponse.from(repository.saveAndFlush(tagType));
    }

    public void delete(UUID id) {
        repository.delete(getRequired(id));
    }

    private TagType getRequired(UUID id) {
        return repository.findById(id)
                .orElseThrow(() -> new TagTypeNotFoundException(id));
    }

    private void assertNameIsAvailable(String name, UUID currentId) {
        String trimmedName = name.trim();
        boolean exists = currentId == null
                ? repository.existsByNameIgnoreCase(trimmedName)
                : repository.existsByNameIgnoreCaseAndIdNot(trimmedName, currentId);
        if (exists) {
            throw new DuplicateTagTypeNameException(trimmedName);
        }
    }
}
