package com.agustin.keikakuflow.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

import java.util.Map;

@ResponseStatus(HttpStatus.NOT_FOUND)
public class RecursoNoEncontradoException extends ApiException {

    private static final String DEFAULT_CODE = "apiErrors.common.notFound";

    public RecursoNoEncontradoException(String mensaje) {
        super(HttpStatus.NOT_FOUND, DEFAULT_CODE, mensaje, Map.of());
    }

    public RecursoNoEncontradoException(String code, String mensaje) {
        super(HttpStatus.NOT_FOUND, code, mensaje, Map.of());
    }

    public RecursoNoEncontradoException(String code, String mensaje, Map<String, Object> params) {
        super(HttpStatus.NOT_FOUND, code, mensaje, params);
    }
}
