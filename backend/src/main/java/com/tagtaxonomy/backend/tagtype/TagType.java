package com.tagtaxonomy.backend.tagtype;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import jakarta.persistence.Version;
import java.time.OffsetDateTime;
import java.util.UUID;

@Entity
@Table(name = "tag_types")
public class TagType {

    @Id
    private UUID id;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(length = 500)
    private String description;

    @Column(name = "is_multi_value", nullable = false)
    private boolean multiValue;

    @Column(name = "is_required", nullable = false)
    private boolean required;

    @Version
    @Column(nullable = false)
    private long version;

    @Column(name = "created_at", nullable = false, updatable = false)
    private OffsetDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private OffsetDateTime updatedAt;

    protected TagType() {
        // Required by JPA when it reads a row from the database.
    }

    public TagType(String name, String description, boolean multiValue, boolean required) {
        this.name = name;
        this.description = description;
        this.multiValue = multiValue;
        this.required = required;
    }

    @PrePersist
    void prepareForInsert() {
        id = UUID.randomUUID();
        createdAt = OffsetDateTime.now();
        updatedAt = createdAt;
    }

    @PreUpdate
    void prepareForUpdate() {
        updatedAt = OffsetDateTime.now();
    }

    void update(String name, String description, boolean multiValue, boolean required) {
        this.name = name;
        this.description = description;
        this.multiValue = multiValue;
        this.required = required;
    }

    public UUID getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getDescription() {
        return description;
    }

    public boolean isMultiValue() {
        return multiValue;
    }

    public boolean isRequired() {
        return required;
    }

    public long getVersion() {
        return version;
    }

    public OffsetDateTime getCreatedAt() {
        return createdAt;
    }

    public OffsetDateTime getUpdatedAt() {
        return updatedAt;
    }
}
