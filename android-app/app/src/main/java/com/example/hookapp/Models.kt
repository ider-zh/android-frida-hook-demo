package com.example.hookapp

data class LoginRequest(
    val username: String,
    val password: String
)

data class LoginResponse(
    val access_token: String,
    val token_type: String,
    val expires_in: Int
)

data class ProfileResponse(
    val username: String,
    val message: String
)
