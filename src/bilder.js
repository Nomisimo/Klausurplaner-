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

// Die Szenen neben dem Lernpfad, zwei je Lernfeld. Kurze Abschnitte zeigen nur die erste.
export const PFAD_SZENEN = {
  lf1: ['antje_152_stromverteiler_fisch', 'antje_086_vt_multimeter_cee_stecker'],
  lf2: ['antje_102_vt_isolierhandschuhe_vde', 'antje_089_vt_elektrischer_funke'],
  lf3: ['antje_103_vt_exit_rettungszeichen', 'antje_155_feuerloescher_fisch'],
  lf4: ['antje_145_traverse_tragen_fisch', 'antje_157_wasserwaage_case_fisch'],
  lf5: ['antje_083_vt_buehnenscheinwerfer', 'antje_093_vt_dmx_lichtpult'],
  lf6: ['antje_149_kamera_stativ_fisch', 'antje_156_netzwerk_link_ok_fisch'],
  lf7: ['antje_151_kettenzug_steuerung_fisch', 'antje_087_vt_truss_schraubenschluessel'],
  lf8: ['antje_153_mikrofon_test_fisch', 'antje_082_vt_digitales_mischpult'],
  lf9: ['antje_098_vt_cad_buehnenplan', 'antje_159_kaffeepause_case_fisch'],
  lf10: ['antje_110_vt_ohmsches_gesetz_formel', 'antje_095_vt_massband_wasserwaage'],
  lf11: ['antje_150_absperrgitter_warnweste_fisch', 'antje_097_vt_klettergurt_psa'],
  wiso: ['antje_099_vt_fachgespraech_pult', 'antje_111_vt_ihk_zertifikat'],
  but1: ['antje_202_bt_showreel_praesentieren', 'antje_213_bt_regiekappe'],
  but2: ['antje_203_bt_farbtafel_kamera_einrichten', 'antje_149_kamera_stativ_fisch'],
  but3: ['antje_205_bt_tonangel_aussenaufnahme', 'antje_101_vt_videokamera_medienserver'],
  but4: ['antje_204_bt_schnittplatz_timeline', 'antje_156_netzwerk_link_ok_fisch'],
  but5: ['antje_212_bt_on_air_kopfhoerer', 'antje_153_mikrofon_test_fisch'],
  but6: ['antje_206_bt_bildregie_monitore', 'antje_082_vt_digitales_mischpult'],
  but7: ['antje_207_bt_animation_keyframes', 'antje_106_vt_netzwerk_artnet_dante'],
  but8: ['antje_208_bt_interview_reportage', 'antje_159_kaffeepause_case_fisch'],
  but9: ['antje_209_bt_filmklappe_szene', 'antje_096_vt_showtime_scheinwerfer'],
  but10: ['antje_210_bt_greenscreen_studio', 'antje_083_vt_buehnenscheinwerfer'],
  but11: ['antje_211_bt_storyboard_konzept', 'antje_098_vt_cad_buehnenplan'],
  butwiso: ['antje_099_vt_fachgespraech_pult', 'antje_111_vt_ihk_zertifikat'],
};
