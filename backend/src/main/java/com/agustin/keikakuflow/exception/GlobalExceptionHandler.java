package com.agustin.keikakuflow.exception;

import com.fasterxml.jackson.annotation.JsonInclude;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.ConstraintViolation;
import jakarta.validation.ConstraintViolationException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.validation.FieldError;
import org.springframework.web.HttpRequestMethodNotSupportedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.servlet.resource.NoResourceFoundException;

import java.time.OffsetDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Manejador global de excepciones REST con claves de traducción (i18n) y mensajes legibles de respaldo.
 */
@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    @JsonInclude(JsonInclude.Include.NON_EMPTY)
    public record ApiErrorResponse(
            OffsetDateTime timestamp,
            int status,
            String error,
            String code,
            Map<String, Object> params,
            String message,
            String path,
            List<FieldValidationError> errors
    ) {
    }

    @JsonInclude(JsonInclude.Include.NON_EMPTY)
    public record FieldValidationError(
            String field,
            String code,
            Map<String, Object> params,
            String defaultMessage
    ) {
    }

    @ExceptionHandler(ApiException.class)
    public ResponseEntity<ApiErrorResponse> handleApiException(
            ApiException ex,
            HttpServletRequest request) {
        return buildResponse(ex.getStatus(), ex.getCode(), ex.getParams(), ex.getMessage(), request, null);
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiErrorResponse> handleValidation(
            MethodArgumentNotValidException ex,
            HttpServletRequest request) {
        List<FieldValidationError> fieldErrors = ex.getBindingResult()
                .getFieldErrors()
                .stream()
                .map(this::toFieldError)
                .toList();

        String code = fieldErrors.isEmpty()
                ? "apiErrors.common.validationFailed"
                : fieldErrors.get(0).code();
        Map<String, Object> params = fieldErrors.isEmpty()
                ? Map.of()
                : fieldErrors.get(0).params();
        String message = fieldErrors.isEmpty()
                ? "Los datos enviados no son válidos"
                : fieldErrors.get(0).defaultMessage();

        return buildResponse(HttpStatus.BAD_REQUEST, code, params, message, request, fieldErrors);
    }

    @ExceptionHandler(ConstraintViolationException.class)
    public ResponseEntity<ApiErrorResponse> handleConstraintViolation(
            ConstraintViolationException ex,
            HttpServletRequest request) {
        List<FieldValidationError> fieldErrors = ex.getConstraintViolations()
                .stream()
                .map(v -> new FieldValidationError(
                        v.getPropertyPath() != null ? v.getPropertyPath().toString() : "param",
                        "apiErrors.common.validationFailed",
                        Map.of(),
                        v.getMessage() != null ? v.getMessage() : "Valor no válido"))
                .toList();

        String message = fieldErrors.isEmpty()
                ? "Los parámetros enviados no son válidos"
                : fieldErrors.get(0).defaultMessage();

        return buildResponse(
                HttpStatus.BAD_REQUEST,
                "apiErrors.common.validationFailed",
                Map.of(),
                message,
                request,
                fieldErrors);
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<ApiErrorResponse> handleUnreadableBody(
            HttpMessageNotReadableException ex,
            HttpServletRequest request) {
        return buildResponse(
                HttpStatus.BAD_REQUEST,
                "apiErrors.common.invalidJson",
                Map.of(),
                "El cuerpo de la petición no tiene un formato JSON válido",
                request,
                null);
    }

    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<ApiErrorResponse> handleTypeMismatch(
            MethodArgumentTypeMismatchException ex,
            HttpServletRequest request) {
        String param = ex.getName();
        return buildResponse(
                HttpStatus.BAD_REQUEST,
                "apiErrors.common.invalidParameter",
                Map.of("param", param),
                "El parámetro '" + param + "' tiene un valor no válido",
                request,
                null);
    }

    @ExceptionHandler(MissingServletRequestParameterException.class)
    public ResponseEntity<ApiErrorResponse> handleMissingParam(
            MissingServletRequestParameterException ex,
            HttpServletRequest request) {
        String param = ex.getParameterName();
        return buildResponse(
                HttpStatus.BAD_REQUEST,
                "apiErrors.common.missingParameter",
                Map.of("param", param),
                "Falta el parámetro obligatorio '" + param + "'",
                request,
                null);
    }

    @ExceptionHandler(HttpRequestMethodNotSupportedException.class)
    public ResponseEntity<ApiErrorResponse> handleMethodNotAllowed(
            HttpRequestMethodNotSupportedException ex,
            HttpServletRequest request) {
        String method = ex.getMethod() != null ? ex.getMethod() : "";
        return buildResponse(
                HttpStatus.METHOD_NOT_ALLOWED,
                "apiErrors.common.methodNotAllowed",
                Map.of("method", method),
                "Método HTTP no permitido: " + method,
                request,
                null);
    }

    @ExceptionHandler(NoResourceFoundException.class)
    public ResponseEntity<ApiErrorResponse> handleNoResourceFound(
            NoResourceFoundException ex,
            HttpServletRequest request) {
        return buildResponse(
                HttpStatus.NOT_FOUND,
                "apiErrors.common.notFound",
                Map.of(),
                "Recurso no encontrado",
                request,
                null);
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<ApiErrorResponse> handleDataIntegrity(
            DataIntegrityViolationException ex,
            HttpServletRequest request) {
        log.warn("Conflicto de integridad en {}: {}", request.getRequestURI(), ex.getMostSpecificCause().getMessage());
        return buildResponse(
                HttpStatus.CONFLICT,
                "apiErrors.common.dataIntegrityConflict",
                Map.of(),
                "Conflicto de integridad con los datos existentes",
                request,
                null);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiErrorResponse> handleUnexpected(
            Exception ex,
            HttpServletRequest request) {
        log.error("Error inesperado en {}", request.getRequestURI(), ex);
        return buildResponse(
                HttpStatus.INTERNAL_SERVER_ERROR,
                "apiErrors.common.internalError",
                Map.of(),
                "Ha ocurrido un error interno en el servidor",
                request,
                null);
    }

    private FieldValidationError toFieldError(FieldError error) {
        String field = error.getField();
        String defaultMessage = error.getDefaultMessage() != null
                ? error.getDefaultMessage()
                : "Valor no válido";
        Map<String, Object> params = extractConstraintParams(error);
        String code = resolveValidationCode(field, error.getCode());
        return new FieldValidationError(field, code, params, defaultMessage);
    }

    private String resolveValidationCode(String field, String constraintCode) {
        if ("Email".equals(constraintCode)) {
            return "auth.errors.emailInvalid";
        }
        if ("NotBlank".equals(constraintCode) || "NotNull".equals(constraintCode)) {
            return switch (field) {
                case "username" -> "apiErrors.validation.usernameRequired";
                case "email" -> "apiErrors.validation.emailRequired";
                case "password", "currentPassword", "newPassword" -> "auth.errors.passwordRequired";
                default -> "apiErrors.validation.required";
            };
        }
        if ("Size".equals(constraintCode)) {
            return switch (field) {
                case "username" -> "accountSettings.profile.usernameInvalid";
                case "bio" -> "accountSettings.profile.bioMaxError";
                case "displayName" -> "apiErrors.validation.displayNameMax";
                case "email" -> "apiErrors.validation.emailMax";
                case "newPassword" -> "accountSettings.account.passwordMinError";
                case "password" -> "auth.errors.passwordMinLength";
                case "avatarUrl" -> "apiErrors.validation.avatarUrlMax";
                default -> "apiErrors.common.validationFailed";
            };
        }
        if ("Pattern".equals(constraintCode)) {
            return switch (field) {
                case "themePreference" -> "apiErrors.settings.invalidTheme";
                case "language" -> "apiErrors.settings.invalidLanguage";
                default -> "apiErrors.common.validationFailed";
            };
        }
        return "apiErrors.common.validationFailed";
    }

    private Map<String, Object> extractConstraintParams(FieldError error) {
        Map<String, Object> params = new LinkedHashMap<>();
        try {
            ConstraintViolation<?> violation = error.unwrap(ConstraintViolation.class);
            Map<String, Object> attrs = violation.getConstraintDescriptor().getAttributes();
            if (attrs.containsKey("min")) {
                params.put("min", attrs.get("min"));
            }
            if (attrs.containsKey("max")) {
                params.put("max", attrs.get("max"));
            }
        } catch (IllegalArgumentException ignored) {
            // No es una ConstraintViolation de Jakarta Validation.
        }
        return params;
    }

    private ResponseEntity<ApiErrorResponse> buildResponse(
            HttpStatus status,
            String code,
            Map<String, Object> params,
            String message,
            HttpServletRequest request,
            List<FieldValidationError> errors) {
        ApiErrorResponse body = new ApiErrorResponse(
                OffsetDateTime.now(),
                status.value(),
                status.getReasonPhrase(),
                code,
                params,
                message != null && !message.isBlank() ? message : status.getReasonPhrase(),
                request.getRequestURI(),
                errors);
        return ResponseEntity.status(status).body(body);
    }
}
