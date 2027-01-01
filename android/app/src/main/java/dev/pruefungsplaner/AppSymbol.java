package dev.pruefungsplaner;

import android.content.ComponentName;
import android.content.Context;
import android.content.pm.PackageManager;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

// App-Symbol je Beruf: schaltet zwischen den beiden activity-alias im Manifest um.
// Erst im Hintergrund, weil manche Android-Versionen die App beim Umschalten schließen.
@CapacitorPlugin(name = "AppSymbol")
public class AppSymbol extends Plugin {

    private static final String NORMAL = "dev.pruefungsplaner.MainActivity";
    private static final String BUT = "dev.pruefungsplaner.SymbolBut";

    private volatile String gewuenscht = null;

    @PluginMethod
    public void setze(PluginCall call) {
        gewuenscht = "but".equals(call.getString("beruf")) ? BUT : NORMAL;
        call.resolve();
    }

    @Override
    protected void handleOnStop() {
        super.handleOnStop();
        if (gewuenscht == null) return;
        boolean but = gewuenscht.equals(BUT);
        if (istAn(BUT) == but && istAn(NORMAL) != but) return;
        // Erst einschalten, dann ausschalten: Ohne Eintrag wäre die App nicht mehr zu finden
        schalte(but ? BUT : NORMAL, true);
        schalte(but ? NORMAL : BUT, false);
    }

    private boolean istAn(String name) {
        int z = getContext().getPackageManager().getComponentEnabledSetting(new ComponentName(getContext(), name));
        return z == PackageManager.COMPONENT_ENABLED_STATE_DEFAULT ? name.equals(NORMAL) : z == PackageManager.COMPONENT_ENABLED_STATE_ENABLED;
    }

    private void schalte(String name, boolean an) {
        Context c = getContext();
        int z = an ? PackageManager.COMPONENT_ENABLED_STATE_ENABLED : PackageManager.COMPONENT_ENABLED_STATE_DISABLED;
        c.getPackageManager().setComponentEnabledSetting(new ComponentName(c, name), z, PackageManager.DONT_KILL_APP);
    }
}
