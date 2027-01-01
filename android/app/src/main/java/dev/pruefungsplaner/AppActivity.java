package dev.pruefungsplaner;

import android.os.Bundle;
import android.view.View;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

// Hieß bis 0.23 MainActivity. Der Name gehört jetzt dem Eintrag mit dem normalen Symbol (AndroidManifest.xml).
public class AppActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(AppSymbol.class);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        // Kein Dehn-Effekt am Rand (Android 12+): sonst rutscht beim Wischen zur Seite
        // die schwebende Tab-Leiste kurz mit nach unten.
        getBridge().getWebView().setOverScrollMode(View.OVER_SCROLL_NEVER);
    }
}
