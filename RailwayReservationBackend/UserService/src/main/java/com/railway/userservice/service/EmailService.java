package com.railway.userservice.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {
    
    private static final Logger log = LoggerFactory.getLogger(EmailService.class);
    
    @Autowired(required = false)
    private JavaMailSender javaMailSender;
    
    @Value("${spring.mail.username:noreply@railway.com}")
    private String fromEmail;
    
    @Value("${server.port:8081}")
    private String serverPort;
    
    public void sendVerificationEmail(String toEmail, String firstName, String verificationToken) {
        try {
            if (javaMailSender == null) {
                log.warn("Email service not configured. Verification token for {}: {}", toEmail, verificationToken);
                return;
            }
            
            String verificationLink = "http://localhost:" + serverPort + "/api/v1/auth/verify-email?token=" + verificationToken;
            
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(toEmail);
            message.setSubject("Email Verification - Railway Reservation System");
            message.setText("Hi " + firstName + ",\n\n" +
                    "Thank you for registering with Railway Reservation System.\n\n" +
                    "Please verify your email by clicking the link below:\n" +
                    verificationLink + "\n\n" +
                    "This link will expire in 24 hours.\n\n" +
                    "Best regards,\n" +
                    "Railway Reservation System Team");
            
            javaMailSender.send(message);
            log.info("Verification email sent successfully to: {}", toEmail);
        } catch (Exception e) {
            log.error("Failed to send verification email to: {}", toEmail, e);
        }
    }
    
    public void sendPasswordResetEmail(String toEmail, String firstName, String resetToken) {
        try {
            if (javaMailSender == null) {
                log.warn("Email service not configured. Reset token for {}: {}", toEmail, resetToken);
                return;
            }
            
            String resetLink = "http://localhost:" + serverPort + "/api/v1/auth/reset-password?token=" + resetToken;
            
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(toEmail);
            message.setSubject("Password Reset - Railway Reservation System");
            message.setText("Hi " + firstName + ",\n\n" +
                    "You requested a password reset for your Railway Reservation System account.\n\n" +
                    "Please reset your password by clicking the link below:\n" +
                    resetLink + "\n\n" +
                    "This link will expire in 24 hours.\n\n" +
                    "If you did not request this, please ignore this email.\n\n" +
                    "Best regards,\n" +
                    "Railway Reservation System Team");
            
            javaMailSender.send(message);
            log.info("Password reset email sent successfully to: {}", toEmail);
        } catch (Exception e) {
            log.error("Failed to send password reset email to: {}", toEmail, e);
        }
    }
}
