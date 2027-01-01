package dev.pruefungsplaner;

import android.graphics.Color;
import android.os.Bundle;
import android.view.View;
import androidx.activity.EdgeToEdge;
import androidx.activity.SystemBarStyle;
import com.getcapacitor.BridgeActivity;

// Hieß bis 0.23 MainActivity. Der Name gehört jetzt dem Eintrag mit dem normalen Symbol (AndroidManifest.xml).
public class AppActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(AppSymbol.class);
        super.onCreate(savedInstanceState);
        // Die App ist immer dunkel, also helle Zeichen in Statusleiste und Navigation, auch wenn das Handy auf hell steht.
        // Die Leisten sind durchsichtig: Dahinter liegt die Navigationsleiste der App.
        SystemBarStyle dunkel = SystemBarStyle.dark(Color.TRANSPARENT);
        EdgeToEdge.enable(this, dunkel, dunkel);
        // Kein Dehn-Effekt am Rand (Android 12+): sonst rutscht beim Wischen zur Seite
        // die schwebende Tab-Leiste kurz mit nach unten.
        getBridge().getWebView().setOverScrollMode(View.OVER_SCROLL_NEVER);
    }
}
