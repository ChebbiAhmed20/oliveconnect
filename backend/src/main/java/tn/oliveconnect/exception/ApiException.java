package tn.oliveconnect.exception;

import org.springframework.http.HttpStatus;

public class ApiException extends RuntimeException {

    private final HttpStatus status;
    private final String rgCode;

    public ApiException(HttpStatus status, String message) {
        this(status, null, message);
    }

    public ApiException(HttpStatus status, String rgCode, String message) {
        super(message);
        this.status = status;
        this.rgCode = rgCode;
    }

    public HttpStatus getStatus() {
        return status;
    }

    public String getRgCode() {
        return rgCode;
    }
}
