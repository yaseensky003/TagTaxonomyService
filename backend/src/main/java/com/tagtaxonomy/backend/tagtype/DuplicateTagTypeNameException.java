package com.tagtaxonomy.backend.tagtype;

public class DuplicateTagTypeNameException extends RuntimeException {

    public DuplicateTagTypeNameException(String name) {
        super("A tag type named '" + name + "' already exists");
    }
}
