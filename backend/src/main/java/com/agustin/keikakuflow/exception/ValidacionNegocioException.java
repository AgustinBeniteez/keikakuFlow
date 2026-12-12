package com.agustin.keikakuflow.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

import java.util.Map;

@ResponseStatus(HttpStatus.BAD_REQUEST)
public class ValidacionNegocioException extends ApiException {

    private static final String DEFAULT_CODE = "apiErrors.common.badRequest";

    public ValidacionNegocioException(String mensaje) {
        super(HttpStatus.BAD_REQUEST, DEFAULT_CODE, mensaje, Map.of());
    }

    public ValidacionNegocioException(String code, String mensaje) {
        super(HttpStatus.BAD_REQUEST, code, mensaje, Map.of());
    }

    public ValidacionNegocioException(String code, String mensaje, Map<String, Object> params) {
        super(HttpStatus.BAD_REQUEST, code, mensaje, params);
    }
}
