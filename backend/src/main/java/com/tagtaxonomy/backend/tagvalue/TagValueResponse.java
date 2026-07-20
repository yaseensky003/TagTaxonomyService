package com.tagtaxonomy.backend.tagvalue;

import java.time.OffsetDateTime;
import java.util.UUID;

public record TagValueResponse(
        UUID id,
        String name,
        String description,
        UUID tagTypeId,
        UUID parentId,
        int depth,
        long version,
        OffsetDateTime createdAt,
        OffsetDateTime updatedAt
) {
    static TagValueResponse from(TagValue tagValue) {
        return new TagValueResponse(
                tagValue.getId(),
                tagValue.getName(),
                tagValue.getDescription(),
                tagValue.getTagType().getId(),
                tagValue.getParent() != null ? tagValue.getParent().getId() : null,
                tagValue.getDepth(),
                tagValue.getVersion(),
                tagValue.getCreatedAt(),
                tagValue.getUpdatedAt()
        );
    }
}
