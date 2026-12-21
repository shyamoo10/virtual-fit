package com.bzead.virtualfitdemo

import android.annotation.SuppressLint
import android.os.Bundle
import android.webkit.JavascriptInterface
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.appcompat.app.AppCompatActivity
import androidx.webkit.WebViewAssetLoader
import androidx.webkit.WebViewCompat

class MainActivity : AppCompatActivity() {

  private lateinit var webView: WebView

  @SuppressLint("SetJavaScriptEnabled")
  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    setContentView(R.layout.activity_main)

    webView = findViewById(R.id.webview)

    // ---- WebView settings ----
    val settings = webView.settings
    settings.javaScriptEnabled = true
    settings.domStorageEnabled = true
    settings.mediaPlaybackRequiresUserGesture = false
    settings.setSupportMultipleWindows(false)

    // Hardware acceleration for smooth 3D rendering
    webView.layerType = WebView.LAYER_TYPE_HARDWARE

    // Allow file access limited to app assets (no arbitrary file:// access)
    settings.allowFileAccess = false
    settings.allowFileAccessFromFileURLs = false
    settings.allowUniversalAccessFromFileURLs = false

    // ---- Bridge: Android -> JavaScript ----
    // Exposed as window.AndroidBridge to the page
    webView.addJavascriptInterface(
      AndroidBridge(this),
      "AndroidBridge"
    )

    // ---- Load via WebViewAssetLoader (no file:// URLs) ----
    val assetLoader = WebViewAssetLoader.Builder()
      .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler())
      .build()

    webView.webViewClient = object : WebViewClient() {
      override fun shouldOverrideUrlLoading(view: WebView, request: android.webkit.WebResourceRequest): Boolean {
        // Let WebViewAssetLoader handle /assets/ URLs
        return false
      }
    }

    WebViewCompat.setWebViewClient(webView, object : androidx.webkit.WebViewCompat.WebViewClient() {
      override fun shouldInterceptRequest(view: WebView, request: android.webkit.WebResourceRequest): android.webkit.WebResourceResponse? {
        return assetLoader.shouldInterceptRequest(request.url)
      }
    })

    // Load the demo page from assets
    webView.loadUrl("file:///android_asset/www/index.html")
  }

  override fun onDestroy() {
    webView.destroy()
    super.onDestroy()
  }

  /** JavaScript interface exposed to the page as window.AndroidBridge */
  inner class AndroidBridge(private val activity: MainActivity) {
    @JavascriptInterface
    fun postMessage(message: String) {
      // Receive messages from the plugin (events forwarded via init(..., bridge: true))
      // e.g. { type: "pluginReady", payload: null } or { type: "error", payload: {...} }
      activity.runOnUiThread {
        android.util.Log.d("VirtualFitBridge", "JS -> Android: $message")
      }
    }
  }

  /** Example: call from Kotlin to JavaScript */
  fun loadOutfit(itemJson: String) {
    webView.post {
      webView.evaluateJavascript(
        "window.VirtualFitNative && window.VirtualFitNative.dispatch(" +
          JSON.stringify(mapOf("op" to "loadOutfit", "item" to itemJson)) +
          ");",
        null
      )
    }
  }

  fun setSize(size: String) {
    webView.post {
      webView.evaluateJavascript(
        "window.VirtualFitNative && window.VirtualFitNative.dispatch(" +
          JSON.stringify(mapOf("op" to "setSize", "size" to size)) +
          ");",
        null
      )
    }
  }

  fun setColor(hex: String) {
    webView.post {
      webView.evaluateJavascript(
        "window.VirtualFitNative && window.VirtualFitNative.dispatch(" +
          JSON.stringify(mapOf("op" to "setColor", "hex" to hex)) +
          ");",
        null
      )
    }
  }
}
