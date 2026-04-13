package com.example.hookapp

import android.content.Intent
import android.os.Bundle
import android.view.View
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import androidx.lifecycle.lifecycleScope
import com.example.hookapp.databinding.ActivityProfileBinding
import kotlinx.coroutines.launch

class ProfileActivity : AppCompatActivity() {
    private lateinit var binding: ActivityProfileBinding
    
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityProfileBinding.inflate(layoutInflater)
        setContentView(binding.root)
        
        PrefsManager.init(this)
        
        if (!PrefsManager.isLoggedIn()) {
            navigateToLogin()
            return
        }
        
        binding.btnLogout.setOnClickListener {
            PrefsManager.clear()
            navigateToLogin()
        }
        
        loadProfile()
    }
    
    private fun loadProfile() {
        binding.progressBar.visibility = View.VISIBLE
        binding.tvError.visibility = View.GONE
        
        val token = PrefsManager.getToken()
        val authHeader = "Bearer $token"
        
        lifecycleScope.launch {
            try {
                val response = RetrofitClient.apiService.getProfile(authHeader)
                
                if (response.isSuccessful) {
                    val profile = response.body()
                    if (profile != null) {
                        binding.tvUsername.text = profile.username
                        binding.tvMessage.text = profile.message
                    }
                } else {
                    when (response.code()) {
                        401 -> {
                            binding.tvError.text = "Token expired. Please login again."
                            binding.tvError.visibility = View.VISIBLE
                            PrefsManager.clear()
                            navigateToLogin()
                        }
                        else -> {
                            binding.tvError.text = "Failed to load profile: ${response.message()}"
                            binding.tvError.visibility = View.VISIBLE
                        }
                    }
                }
            } catch (e: Exception) {
                binding.tvError.text = "Network error: ${e.message}"
                binding.tvError.visibility = View.VISIBLE
                Toast.makeText(this@ProfileActivity, "Network error", Toast.LENGTH_SHORT).show()
            } finally {
                binding.progressBar.visibility = View.GONE
            }
        }
    }
    
    private fun navigateToLogin() {
        startActivity(Intent(this, MainActivity::class.java))
        finish()
    }
}
