import { Zap, Lightbulb, MonitorPlay, Network, Volume2, Wrench, ClipboardList, Landmark, Camera, Mic, Film, Tv, PenLine } from 'lucide-react';

// Farben und Antje-Motive für Fächer, Lernfelder und Lernpfad. Unbekannte Motive ersetzt AntjeFigur durch die Pose.
export const FARBEN = ['#3fa7d6', '#3fb57a', '#e0a020', '#e5633d', '#9a6fe0', '#e0689a', '#2eb5a8', '#f08a4a'];

export const FACH_BILD = {
  elektro: 'antje_110_vt_ohmsches_gesetz_formel',
  licht: 'antje_083_vt_buehnenscheinwerfer',
  medien: 'antje_101_vt_videokamera_medienserver',
  netzwerk: 'antje_106_vt_netzwerk_artnet_dante',
  ton: 'antje_082_vt_digitales_mischpult',
  montage: 'antje_087_vt_truss_schraubenschluessel',
  planorg: 'antje_098_vt_cad_buehnenplan',
  wirtschaft: 'antje_111_vt_ihk_zertifikat',
  'bt-bild': 'antje_203_bt_farbtafel_kamera_einrichten',
  'bt-ton': 'antje_205_bt_tonangel_aussenaufnahme',
  'bt-post': 'antje_204_bt_schnittplatz_timeline',
  'bt-studio': 'antje_206_bt_bildregie_monitore',
  'bt-projekt': 'antje_211_bt_storyboard_konzept',
  'bt-wirtschaft': 'antje_111_vt_ihk_zertifikat',
};
// Symbole für die Fächer ohne Antje-Modus
export const FACH_ICON = {
  elektro: Zap,
  licht: Lightbulb,
  medien: MonitorPlay,
  netzwerk: Network,
  ton: Volume2,
  montage: Wrench,
  planorg: ClipboardList,
  wirtschaft: Landmark,
  'bt-bild': Camera,
  'bt-ton': Mic,
  'bt-post': Film,
  'bt-studio': Tv,
  'bt-projekt': PenLine,
  'bt-wirtschaft': Landmark,
};
export const FELD_BILD = {
  lf1: 'antje_086_vt_multimeter_cee_stecker',
  lf2: 'antje_102_vt_isolierhandschuhe_vde',
  lf3: 'antje_098_vt_cad_buehnenplan',
  lf4: 'antje_145_traverse_tragen_fisch',
};
