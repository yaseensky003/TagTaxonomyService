package com.tagtaxonomy.backend.common;

import com.tagtaxonomy.backend.tagtype.DuplicateTagTypeNameException;
import com.tagtaxonomy.backend.tagtype.TagTypeNotFoundException;
import com.tagtaxonomy.backend.tagvalue.DuplicateTagValueNameException;
import com.tagtaxonomy.backend.tagvalue.TagValueNotFoundException;
import jakarta.persistence.OptimisticLockException;
import java.util.LinkedHashMap;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class ApiExceptionHandler {

    @ExceptionHandler(MethodArgumentNotValidException.class)
    ResponseEntity<Map<String, Object>> handleValidation(MethodArgumentNotValidException exception) {
        Map<String, String> fields = new LinkedHashMap<>();
        exception.getBindingResult().getFieldErrors()
                .forEach(error -> fields.put(error.getField(), error.getDefaultMessage()));
        return error(HttpStatus.BAD_REQUEST, "Validation failed", fields);
    }

    @ExceptionHandler(DuplicateTagTypeNameException.class)
    ResponseEntity<Map<String, Object>> handleDuplicate(DuplicateTagTypeNameException exception) {
        return error(HttpStatus.CONFLICT, exception.getMessage(), Map.of());
    }

    @ExceptionHandler({OptimisticLockException.class})
    ResponseEntity<Map<String, Object>> handleConflict(OptimisticLockException exception) {
        return error(HttpStatus.CONFLICT, exception.getMessage(), Map.of());
    }

    @ExceptionHandler(TagTypeNotFoundException.class)
    ResponseEntity<Map<String, Object>> handleNotFound(TagTypeNotFoundException exception) {
        return error(HttpStatus.NOT_FOUND, exception.getMessage(), Map.of());
    }

    @ExceptionHandler(TagValueNotFoundException.class)
    ResponseEntity<Map<String, Object>> handleTagValueNotFound(TagValueNotFoundException exception) {
        return error(HttpStatus.NOT_FOUND, exception.getMessage(), Map.of());
    }

    @ExceptionHandler(DuplicateTagValueNameException.class)
    ResponseEntity<Map<String, Object>> handleDuplicateTagValue(DuplicateTagValueNameException exception) {
        return error(HttpStatus.CONFLICT, exception.getMessage(), Map.of());
    }

    @ExceptionHandler(IllegalArgumentException.class)
    ResponseEntity<Map<String, Object>> handleIllegalArgument(IllegalArgumentException exception) {
        return error(HttpStatus.CONFLICT, exception.getMessage(), Map.of());
    }

    private ResponseEntity<Map<String, Object>> error(
            HttpStatus status, String message, Map<String, String> fields) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("status", status.value());
        body.put("message", message);
        body.put("fieldErrors", fields);
        return ResponseEntity.status(status).body(body);
    }
}
