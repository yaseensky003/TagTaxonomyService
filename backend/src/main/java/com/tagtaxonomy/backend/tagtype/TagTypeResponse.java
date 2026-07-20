package com.tagtaxonomy.backend.tagtype;

import java.time.OffsetDateTime;
import java.util.UUID;

public record TagTypeResponse(
        UUID id,
        String name,
        String description,
        boolean multiValue,
        boolean required,
        long version,
        OffsetDateTime createdAt,
        OffsetDateTime updatedAt
) {
    static TagTypeResponse from(TagType tagType) {
        return new TagTypeResponse(
                tagType.getId(),
                tagType.getName(),
                tagType.getDescription(),
                tagType.isMultiValue(),
                tagType.isRequired(),
                tagType.getVersion(),
                tagType.getCreatedAt(),
                tagType.getUpdatedAt()
        );
    }
}
