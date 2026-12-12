package com.agustin.keikakuflow.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

import java.util.Map;

@ResponseStatus(HttpStatus.CONFLICT)
public class ConflictoException extends ApiException {

    private static final String DEFAULT_CODE = "apiErrors.common.conflict";

    public ConflictoException(String mensaje) {
        super(HttpStatus.CONFLICT, DEFAULT_CODE, mensaje, Map.of());
    }

    public ConflictoException(String code, String mensaje) {
        super(HttpStatus.CONFLICT, code, mensaje, Map.of());
    }

    public ConflictoException(String code, String mensaje, Map<String, Object> params) {
        super(HttpStatus.CONFLICT, code, mensaje, params);
    }
}
