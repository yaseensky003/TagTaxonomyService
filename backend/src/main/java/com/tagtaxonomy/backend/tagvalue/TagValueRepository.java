package com.tagtaxonomy.backend.tagvalue;

import com.tagtaxonomy.backend.tagtype.TagType;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TagValueRepository extends JpaRepository<TagValue, UUID> {

    boolean existsByTagTypeAndNameIgnoreCase(TagType tagType, String name);

    boolean existsByTagTypeAndNameIgnoreCaseAndIdNot(TagType tagType, String name, UUID id);

    List<TagValue> findByTagTypeOrderByNameAsc(TagType tagType);

    List<TagValue> findByTagTypeAndParentIsNullOrderByNameAsc(TagType tagType);

    List<TagValue> findByParentOrderByNameAsc(TagValue parent);

    long countByTagType(TagType tagType);
}
