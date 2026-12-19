export type RhetoricalRole =
  | "contrast"       // Perbandingan, sebelum/sesudah, perubahan status (= vs ≠)
  | "metric_scale"   // Angka, jarak, ambang batas, durasi, slider
  | "sequence_flow"  // Urutan langkah, timeline, perpindahan slot
  | "rule_gate"      // Syarat lolos/gagal, checklist, pengecualian
  | "cause_effect"   // Pemicu -> dampak, kondisi eksternal/lingkungan
  | "payoff_thesis"; // Inti sari, kesimpulan, takeaway akhir

export type VisualArchetype =
  | "split_morph"
  | "radial_counter"
  | "progress_slider"
  | "slot_transfer"
  | "gate_checklist"
  | "branch_diagram"
  | "ambient_scene"
  | "focal_reveal";

export type CameraMove =
  | "static_subtle_drift"
  | "micro_zoom_in"
  | "micro_zoom_out"
  | "pan_horizontal"
  | "focus_mask_shift";

export type TransitionType =
  | "cross_dissolve"
  | "directional_wipe"
  | "morph_scale"
  | "mask_reveal";

export interface SmartBeat {
  id: string;
  start_ms: number;
  end_ms: number;
  rhetorical_role: RhetoricalRole;
  /** Arketipe visual dipilih oleh Anti-Monotony Director, bukan di-hardcode dari topik */
  visual_archetype: VisualArchetype;
  camera_move: CameraMove;
  transition_in: TransitionType;
  /** Maksimal 2–4 kata kunci yang disorot (border/scale/color accent) */
  emphasis_tokens: string[];
  /** Payload bebas yang di-bind ke komponen generik (bukan teks panjang) */
  data_payload: Record<string, unknown>;
  /** Aktifkan B-roll/ilustrasi generatif hanya jika memang butuh atmosferik */
  needs_broll: boolean;
  /** Caption sudah melewati post-processing glossary & max 2 baris */
  caption_clean: string;
}

export interface AntiMonotonyRules {
  memory_window: number;
  max_consecutive_same_archetype: number;
  max_consecutive_same_camera: number;
  max_stagnation_ms: number;
  safe_zone_9x16: {
    top_px: number;
    bottom_px: number;
    side_px: number;
  };
  caption_rules: {
    max_lines: number;
    max_chars_per_line: number;
  };
}

export interface SmartVideoPlan {
  project_id: string;
  topic_domain: string;
  aspect_ratio: "9:16";
  total_duration_ms: number;
  /** Kamus normalisasi dinamis per proyek (mis. istilah fiqih, medis, saham, dll.) */
  auto_glossary: Record<string, string>;
  rules: AntiMonotonyRules;
  beats: SmartBeat[];
}
