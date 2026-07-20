package com.tagtaxonomy.backend.tagvalue;

public class DuplicateTagValueNameException extends RuntimeException {

    public DuplicateTagValueNameException(String name) {
        super("A tag value named '" + name + "' already exists in this tag type");
    }
}
