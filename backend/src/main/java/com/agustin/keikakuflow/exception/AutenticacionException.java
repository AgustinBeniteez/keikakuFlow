package com.agustin.keikakuflow.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

import java.util.Map;

@ResponseStatus(HttpStatus.UNAUTHORIZED)
public class AutenticacionException extends ApiException {

    private static final String DEFAULT_CODE = "apiErrors.auth.unauthorized";

    public AutenticacionException(String mensaje) {
        super(HttpStatus.UNAUTHORIZED, DEFAULT_CODE, mensaje, Map.of());
    }

    public AutenticacionException(String code, String mensaje) {
        super(HttpStatus.UNAUTHORIZED, code, mensaje, Map.of());
    }

    public AutenticacionException(String code, String mensaje, Map<String, Object> params) {
        super(HttpStatus.UNAUTHORIZED, code, mensaje, params);
    }
}
