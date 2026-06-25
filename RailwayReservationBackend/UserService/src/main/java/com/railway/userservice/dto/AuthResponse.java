package com.railway.userservice.dto;

public class AuthResponse {
    
    private String message;
    private String token;
    private UserDto user;
    private boolean success;
    
    public AuthResponse() {
    }
    
    public AuthResponse(String message, String token, UserDto user, boolean success) {
        this.message = message;
        this.token = token;
        this.user = user;
        this.success = success;
    }
    
    public String getMessage() {
        return message;
    }
    
    public void setMessage(String message) {
        this.message = message;
    }
    
    public String getToken() {
        return token;
    }
    
    public void setToken(String token) {
        this.token = token;
    }
    
    public UserDto getUser() {
        return user;
    }
    
    public void setUser(UserDto user) {
        this.user = user;
    }
    
    public boolean isSuccess() {
        return success;
    }
    
    public void setSuccess(boolean success) {
        this.success = success;
    }
}
