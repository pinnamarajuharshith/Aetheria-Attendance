package com.example.aetheriaattendance.ui.main

import android.content.Context
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import com.example.aetheriaattendance.MainActivity
import com.example.aetheriaattendance.AppScreen
import androidx.compose.ui.platform.LocalContext

import androidx.navigation3.runtime.NavKey

@Composable
fun MainScreen(
    onItemClick: (NavKey) -> Unit,
    modifier: Modifier = Modifier
) {
    val context = LocalContext.current
    if (context is MainActivity) {
        AppScreen(activity = context)
    }
}
