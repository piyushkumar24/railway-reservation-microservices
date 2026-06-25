package com.railway.TrainReservation.dto;

public class PaymentRequestDto {
    
    private Token token;
    
    public Token getToken() {
        return token;
    }
    
    public void setToken(Token token) {
        this.token = token;
    }
    
    public static class Token {
        private String id;
        
        public Token() {
        }
        
        public Token(String id) {
            this.id = id;
        }
        
        public String getId() {
            return id;
        }
        
        public void setId(String id) {
            this.id = id;
        }
    }
}

