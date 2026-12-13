/** Bildirim olay tiplerinin tek kaynağı — hem sunucu tarafındaki dispatch
 * mantığı (app/actions/_notifications.ts) hem de tercihler UI'ı
 * (settings-dialog.tsx) buradan besleniyor. Yeni bir bildirim türü eklemek
 * için tek yapılması gereken buraya bir satır eklemek. */
export type NotificationEventType =
  | "mention"
  | "idea_assigned"
  | "comment_added"
  | "idea_moved"
  | "workspace_joined";

export type NotificationEventConfig = {
  /** Tercihler UI'ında gösterilen kısa başlık. */
  label: string;
  /** Tercihler UI'ında başlığın altında gösterilen açıklama. */
  description: string;
  /** Bu olay hiç e-posta gönderebilir mi? false ise tercih UI'ında hiç
   * gösterilmez ve dispatch e-postayı atlar (sadece uygulama içi bildirim). */
  emailEligible: boolean;
  /** Kullanıcının bu olay için hiç tercih kaydı yoksa varsayılan davranış. */
  defaultEmailEnabled: boolean;
  /** Olay şu an bildirim üretiyor mu? false iken notifyEvent ne uygulama içi
   * bildirim ne e-posta üretir, zil eski kayıtlarını listelemez ve tercihler
   * penceresinde gösterilmez. Kullanıcının kayıtlı tercihleri SİLİNMEZ;
   * `true` yapınca her şey olduğu gibi geri gelir. */
  active: boolean;
};

/* Sade ilk deneyim (docs/kararlar/sade-ilk-deneyim.md): bildirim zili
 * geçici olarak yalnız yorum ve @ bildirimlerini taşıyor. Hangi türün aktif
 * olduğu her olayın `active` alanında tek yerde tanımlı. */
export const NOTIFICATION_EVENTS: Record<NotificationEventType, NotificationEventConfig> = {
  mention: {
    label: "Yorumda etiketlenme",
    description: "Bir yorumda @ ile etiketlendiğinizde",
    emailEligible: true,
    defaultEmailEnabled: true,
    active: true,
  },
  idea_assigned: {
    label: "Fikir ataması",
    description: "Size bir fikir atandığında",
    emailEligible: true,
    defaultEmailEnabled: true,
    // Sade ilk deneyim: atama özelliği kapalı (lib/features.ts).
    active: false,
  },
  workspace_joined: {
    label: "Alana katılımlar",
    description: "Çalışma alanınıza yeni biri katıldığında",
    emailEligible: true,
    defaultEmailEnabled: false,
    // Açık ama dar: yalnız davet yetkisi olanlara (sahip, yönetici) gider;
    // daveti gönderenin "link işe yaradı mı?" döngüsünü kapatır. Tek üyeli
    // alanda alıcı olmadığı için ilk deneyimi etkilemez.
    active: true,
  },
  comment_added: {
    label: "Yorumlar",
    description: "Oluşturduğunuz veya daha önce yorum yaptığınız bir fikre yorum geldiğinde",
    emailEligible: true,
    defaultEmailEnabled: false,
    active: true,
  },
  idea_moved: {
    label: "Kart taşıma",
    description: "Oluşturduğunuz bir fikir başka bir duruma taşındığında",
    emailEligible: true,
    defaultEmailEnabled: false,
    // Sade ilk deneyim: aşama değişimi karar izinde (versiyon geçmişi) zaten
    // görünüyor; zilde gürültü yapmasın.
    active: false,
  },
};

export const EMAIL_ELIGIBLE_EVENT_TYPES = (
  Object.entries(NOTIFICATION_EVENTS) as [NotificationEventType, NotificationEventConfig][]
)
  .filter(([, config]) => config.emailEligible)
  .map(([type]) => type);

/** Şu an bildirim üreten olay tipleri (bkz. `active`). */
export const ACTIVE_NOTIFICATION_TYPES = (
  Object.entries(NOTIFICATION_EVENTS) as [NotificationEventType, NotificationEventConfig][]
)
  .filter(([, config]) => config.active)
  .map(([type]) => type);

export function isNotificationTypeActive(type: string): type is NotificationEventType {
  return (ACTIVE_NOTIFICATION_TYPES as string[]).includes(type);
}

/** Tercihler penceresinde gösterilen tipler: e-posta gönderebilen ve aktif
 * olanlar. EMAIL_ELIGIBLE_EVENT_TYPES değişmiyor; pasif türlerin kayıtlı
 * tercihleri okunmaya ve saklanmaya devam eder. */
export const ACTIVE_EMAIL_PREFERENCE_TYPES = EMAIL_ELIGIBLE_EVENT_TYPES.filter((type) =>
  isNotificationTypeActive(type)
);
