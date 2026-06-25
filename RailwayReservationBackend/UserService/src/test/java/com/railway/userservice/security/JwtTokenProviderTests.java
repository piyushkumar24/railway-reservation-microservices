package com.railway.userservice.security;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.MockitoAnnotations;
import org.springframework.test.util.ReflectionTestUtils;

@DisplayName("JwtTokenProvider Unit Tests")
class JwtTokenProviderTests {

    @InjectMocks
    private JwtTokenProvider jwtTokenProvider;

    private String testEmail;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
        testEmail = "test@example.com";
        
        // Mock the secret key and expiration
        // HS512 requires a key that is at least 64 bytes (512 bits) for security compliance
        ReflectionTestUtils.setField(jwtTokenProvider, "jwtSecret", "test-secret-key-for-testing-purposes-very-long-key-that-is-at-least-64-bytes-long-for-hs512-algorithm-compliance-and-security");
        ReflectionTestUtils.setField(jwtTokenProvider, "jwtExpirationInMs", 86400000); // 24 hours
    }

    @Test
    @DisplayName("Should generate valid JWT token")
    void testGenerateToken() {
        // Act
        String token = jwtTokenProvider.generateToken(testEmail);

        // Assert
        assertNotNull(token);
        assertFalse(token.isEmpty());
        assertTrue(token.length() > 0);
    }

    @Test
    @DisplayName("Should extract email from valid token")
    void testGetEmailFromToken() {
        // Arrange
        String token = jwtTokenProvider.generateToken(testEmail);

        // Act
        String extractedEmail = jwtTokenProvider.getEmailFromToken(token);

        // Assert
        assertNotNull(extractedEmail);
        assertEquals(testEmail, extractedEmail);
    }

    @Test
    @DisplayName("Should validate token expiration")
    void testIsTokenExpired() {
        // Arrange
        String token = jwtTokenProvider.generateToken(testEmail);

        // Act
        boolean isExpired = jwtTokenProvider.isTokenExpired(token);

        // Assert
        assertFalse(isExpired);
    }

    @Test
    @DisplayName("Should validate correct token")
    void testValidateToken() {
        // Arrange
        String token = jwtTokenProvider.generateToken(testEmail);

        // Act
        boolean isValid = jwtTokenProvider.validateToken(token);

        // Assert
        assertTrue(isValid);
    }

    @Test
    @DisplayName("Should return false for invalid token")
    void testValidateInvalidToken() {
        // Arrange
        String invalidToken = "invalid.jwt.token";

        // Act
        boolean isValid = jwtTokenProvider.validateToken(invalidToken);

        // Assert
        assertFalse(isValid);
    }

    @Test
    @DisplayName("Should generate different tokens for same email")
    void testTokenUniqueness() throws InterruptedException {
        // Act
        String token1 = jwtTokenProvider.generateToken(testEmail);
        Thread.sleep(1100); // Sleep for more than 1 second to ensure different JWT timestamp (iat is in seconds)
        String token2 = jwtTokenProvider.generateToken(testEmail);

        // Assert - Tokens should be different due to different timestamps
        assertNotEquals(token1, token2);
    }

    @Test
    @DisplayName("Should extract same email from multiple tokens")
    void testMultipleTokenExtraction() {
        // Arrange
        String token1 = jwtTokenProvider.generateToken(testEmail);
        String token2 = jwtTokenProvider.generateToken(testEmail);

        // Act
        String email1 = jwtTokenProvider.getEmailFromToken(token1);
        String email2 = jwtTokenProvider.getEmailFromToken(token2);

        // Assert
        assertEquals(testEmail, email1);
        assertEquals(testEmail, email2);
        assertEquals(email1, email2);
    }
}
