package com.agustin.keikakuflow.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

import java.util.Map;

@ResponseStatus(HttpStatus.FORBIDDEN)
public class AccesoDenegadoException extends ApiException {

    private static final String DEFAULT_CODE = "apiErrors.common.forbidden";

    public AccesoDenegadoException(String mensaje) {
        super(HttpStatus.FORBIDDEN, DEFAULT_CODE, mensaje, Map.of());
    }

    public AccesoDenegadoException(String code, String mensaje) {
        super(HttpStatus.FORBIDDEN, code, mensaje, Map.of());
    }

    public AccesoDenegadoException(String code, String mensaje, Map<String, Object> params) {
        super(HttpStatus.FORBIDDEN, code, mensaje, params);
    }
}
