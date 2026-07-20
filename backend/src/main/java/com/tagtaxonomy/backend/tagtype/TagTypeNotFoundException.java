package com.tagtaxonomy.backend.tagtype;

import java.util.UUID;

public class TagTypeNotFoundException extends RuntimeException {

    public TagTypeNotFoundException(UUID id) {
        super("Tag type " + id + " was not found");
    }
}
