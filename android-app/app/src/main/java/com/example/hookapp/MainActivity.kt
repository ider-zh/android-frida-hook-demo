package com.example.hookapp

import android.content.Intent
import android.os.Bundle
import android.view.View
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import androidx.lifecycle.lifecycleScope
import com.example.hookapp.databinding.ActivityLoginBinding
import kotlinx.coroutines.launch

class MainActivity : AppCompatActivity() {
    private lateinit var binding: ActivityLoginBinding
    
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityLoginBinding.inflate(layoutInflater)
        setContentView(binding.root)
        
        PrefsManager.init(this)
        
        if (PrefsManager.isLoggedIn()) {
            navigateToProfile()
            return
        }
        
        binding.btnLogin.setOnClickListener {
            val username = binding.etUsername.text.toString().trim()
            val password = binding.etPassword.text.toString().trim()
            
            if (username.isEmpty() || password.isEmpty()) {
                Toast.makeText(this, "Please fill all fields", Toast.LENGTH_SHORT).show()
                return@setOnClickListener
            }
            
            login(username, password)
        }
    }
    
    private fun login(username: String, password: String) {
        binding.progressBar.visibility = View.VISIBLE
        binding.btnLogin.isEnabled = false
        binding.tvError.visibility = View.GONE
        binding.tvToken.visibility = View.GONE
        
        lifecycleScope.launch {
            try {
                val response = RetrofitClient.apiService.login(LoginRequest(username, password))
                
                if (response.isSuccessful) {
                    val loginResponse = response.body()
                    if (loginResponse != null) {
                        PrefsManager.saveToken(loginResponse.access_token)
                        PrefsManager.saveUsername(username)
                        
                        binding.tvToken.text = "Token: ${loginResponse.access_token.take(50)}..."
                        binding.tvToken.visibility = View.VISIBLE
                        
                        Toast.makeText(this@MainActivity, "Login successful!", Toast.LENGTH_SHORT).show()
                        
                        navigateToProfile()
                    }
                } else {
                    val errorMessage = when (response.code()) {
                        401 -> "Invalid username or password"
                        else -> "Login failed: ${response.message()}"
                    }
                    binding.tvError.text = errorMessage
                    binding.tvError.visibility = View.VISIBLE
                }
            } catch (e: Exception) {
                binding.tvError.text = "Network error: ${e.message}"
                binding.tvError.visibility = View.VISIBLE
                Toast.makeText(this@MainActivity, "Network error", Toast.LENGTH_SHORT).show()
            } finally {
                binding.progressBar.visibility = View.GONE
                binding.btnLogin.isEnabled = true
            }
        }
    }
    
    private fun navigateToProfile() {
        startActivity(Intent(this, ProfileActivity::class.java))
        finish()
    }
}
