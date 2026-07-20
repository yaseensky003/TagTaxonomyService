package com.tagtaxonomy.backend.tagvalue;

import java.util.UUID;

public class TagValueNotFoundException extends RuntimeException {

    public TagValueNotFoundException(UUID id) {
        super("Tag value " + id + " was not found");
    }
}
