package com.example

import android.annotation.SuppressLint
import android.content.Intent
import android.graphics.Bitmap
import android.net.Uri
import android.os.Bundle
import android.view.View
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.activity.OnBackPressedCallback
import androidx.activity.compose.setContent
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.viewinterop.AndroidView

private val STORE_URL = BuildConfig.START_URL
private val IS_ADMIN_APP = BuildConfig.IS_ADMIN_APP

class MainActivity : ComponentActivity() {
  private var webViewRef: WebView? = null

  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)

    onBackPressedDispatcher.addCallback(
      this,
      object : OnBackPressedCallback(true) {
        override fun handleOnBackPressed() {
          val wv = webViewRef
          if (wv != null && wv.canGoBack()) {
            wv.goBack()
          } else {
            isEnabled = false
            onBackPressedDispatcher.onBackPressed()
          }
        }
      },
    )

    setContent {
      SSEnterprisesApp(
        onWebViewCreated = { webViewRef = it },
        onExternalUri = { uri -> openExternalUri(uri) },
      )
    }
  }

  private fun openExternalUri(uri: Uri) {
    try {
      val intent = Intent(Intent.ACTION_VIEW, uri)
      startActivity(intent)
    } catch (_: Exception) {
      Toast.makeText(this, "No compatible app found to open this link.", Toast.LENGTH_SHORT).show()
    }
  }
}

@SuppressLint("SetJavaScriptEnabled")
@Composable
fun SSEnterprisesApp(
  onWebViewCreated: (WebView) -> Unit,
  onExternalUri: (Uri) -> Unit,
) {
  var progress by remember { mutableIntStateOf(0) }
  var isLoading by remember { mutableStateOf(true) }
  var hasError by remember { mutableStateOf(false) }
  var webView by remember { mutableStateOf<WebView?>(null) }

  Box(
    modifier =
      Modifier.fillMaxSize()
        .background(Color(0xFFFAF6F0))
        .safeDrawingPadding()
  ) {
    AndroidView(
      modifier = Modifier.fillMaxSize(),
      factory = { ctx ->
        WebView(ctx).apply {
          setLayerType(View.LAYER_TYPE_HARDWARE, null)
          settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            databaseEnabled = true
            loadsImagesAutomatically = true
            useWideViewPort = true
            loadWithOverviewMode = true
            mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
            setSupportZoom(false)
          }

          webChromeClient =
            object : WebChromeClient() {
              override fun onProgressChanged(view: WebView?, newProgress: Int) {
                progress = newProgress
                isLoading = newProgress < 100
              }
            }

          webViewClient =
            object : WebViewClient() {
              override fun onPageStarted(view: WebView?, url: String?, favicon: Bitmap?) {
                hasError = false
                isLoading = true
              }

              override fun onPageFinished(view: WebView?, url: String?) {
                isLoading = false
              }

              override fun onReceivedError(
                view: WebView?,
                request: WebResourceRequest?,
                error: WebResourceError?,
              ) {
                if (request?.isForMainFrame == true) {
                  hasError = true
                  isLoading = false
                }
              }

              override fun shouldOverrideUrlLoading(
                view: WebView?,
                request: WebResourceRequest?,
              ): Boolean {
                val uri = request?.url ?: return false
                val scheme = uri.scheme?.lowercase() ?: ""
                val host = uri.host?.lowercase() ?: ""

                // Open UPI apps (GPay, PhonePe, Paytm, BHIM) and tel/mailto externally
                if (scheme == "upi" || scheme == "tez" || scheme == "phonepe" || scheme == "paytmmp" || scheme == "tel" || scheme == "mailto") {
                  onExternalUri(uri)
                  return true
                }

                // Keep store and Razorpay inside WebView, but block /admin in Customer App
                if (host.contains("ss-enterprises-hooi.onrender.com") || host.contains("razorpay.com")) {
                  if (!IS_ADMIN_APP && (uri.path?.startsWith("/admin") == true)) {
                    view?.loadUrl(STORE_URL)
                    return true
                  }
                  return false
                }

                // Open external links in browser
                if (scheme == "http" || scheme == "https") {
                  onExternalUri(uri)
                  return true
                }
                return false
              }
            }

          loadUrl(STORE_URL)
          webView = this
          onWebViewCreated(this)
        }
      },
    )

    if (isLoading && !hasError) {
      LinearProgressIndicator(
        progress = { progress / 100f },
        modifier = Modifier.fillMaxWidth().height(3.dp).align(Alignment.TopCenter),
        color = Color(0xFFB85C38),
        trackColor = Color(0xFFE8DFD1),
      )
    }

    if (hasError) {
      Column(
        modifier = Modifier.fillMaxSize().background(Color(0xFFFAF6F0)).padding(24.dp),
        verticalArrangement = Arrangement.Center,
        horizontalAlignment = Alignment.CenterHorizontally,
      ) {
        Text(
          text = "SS ENTERPRISES",
          fontSize = 22.sp,
          fontWeight = FontWeight.Bold,
          color = Color(0xFF34332F),
        )
        Spacer(modifier = Modifier.height(8.dp))
        Text(
          text = "Unable to connect to the store. Please check your internet connection and try again.",
          fontSize = 14.sp,
          color = Color(0xFF6B665C),
          textAlign = TextAlign.Center,
        )
        Spacer(modifier = Modifier.height(20.dp))
        Button(
          onClick = {
            hasError = false
            isLoading = true
            webView?.loadUrl(STORE_URL)
          },
          shape = RoundedCornerShape(12.dp),
          colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF34332F)),
        ) {
          Text(text = "Retry Connection", color = Color.White)
        }
      }
    }
  }
}
