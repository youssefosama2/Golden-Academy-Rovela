import React from "react";
import { useTranslation } from "react-i18next";
import { useReport } from "../../../Context/ReportContext";
import "./PlayerInfoCard.css";

const POSITION_TRANSLATION_KEYS = {
  "حارس مرمى (GK)": "goalkeeper",
  "قلب دفاع (CB)": "centerBack",
  "ظهير أيمن (RB)": "rightBack",
  "ظهير أيسر (LB)": "leftBack",
  "وسط مدافع (CDM)": "defensiveMidfielder",
  "وسط ملعب (CM)": "centralMidfielder",
  "وسط مهاجم (AM)": "attackingMidfielder",
  "جناح أيمن (RW/RM)": "rightWinger",
  "جناح أيسر (LW/LM)": "leftWinger",
  "مهاجم متأخر (SS)": "secondStriker",
  "رأس حربة (ST)": "striker",
};

// حساب حالة اشتراك اللاعب
const getSubscriptionStatus = (subscription) => {
  if (
    !subscription ||
    Number(subscription.subscriptions_count || 0) === 0
  ) {
    return "noSubscription";
  }

  if (!subscription.due_date) {
    return "expired";
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [year, month, day] = subscription.due_date
    .split("-")
    .map(Number);

  const dueDate = new Date(year, month - 1, day);

  if (Number.isNaN(dueDate.getTime())) {
    return "expired";
  }

  dueDate.setHours(0, 0, 0, 0);

  const diffDays = Math.round(
    (dueDate.getTime() - today.getTime()) /
      (1000 * 60 * 60 * 24)
  );

  if (diffDays > 7) return "active";

  if (diffDays >= 0) return "expiringSoon";

  return "expired";
};

// تنسيق التاريخ حسب اللغة
const formatDate = (date, language) => {
  if (!date) return "---";

  const [year, month, day] = date.split("-").map(Number);
  const parsedDate = new Date(year, month - 1, day);

  if (Number.isNaN(parsedDate.getTime())) {
    return "---";
  }

  return parsedDate.toLocaleDateString(
    language?.startsWith("ar") ? "ar-EG" : "en-GB"
  );
};

const PlayerInfoCard = () => {
  const { t, i18n } = useTranslation();

  const {
    playerData,
    currentEvaluation,
    playerSubscription,
    loading,
  } = useReport();

  if (loading) {
    return (
      <div className="row mb-4">
        <div className="col-12">
          <section
            className="player-info-card"
            style={{
              minHeight: "160px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#64748b",
              fontWeight: "600",
            }}
          >
            {t("ReportPage.playerInfoCard.loading")}
          </section>
        </div>
      </div>
    );
  }

  if (!playerData) {
    return (
      <div className="row mb-4">
        <div className="col-12">
          <section
            className="player-info-card"
            style={{
              minHeight: "160px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#ef4444",
              fontWeight: "600",
            }}
          >
            {t("ReportPage.playerInfoCard.notFound")}
          </section>
        </div>
      </div>
    );
  }

  const coachName = currentEvaluation?.coach_name || "---";

  const subscriptionStatus = getSubscriptionStatus(
    playerSubscription
  );

  const subscriptionColors = {
    active: "#10b981",
    expiringSoon: "#f59e0b",
    expired: "#ef4444",
    noSubscription: "#64748b",
  };

  const subscriptionColor =
    subscriptionColors[subscriptionStatus];

  const dataFields = [
    {
      label: t("ReportPage.playerInfoCard.coach"),
      value: coachName,
    },
    {
      label: t("ReportPage.playerInfoCard.ageCategory"),
      value: playerData.age_category
        ? t("ReportPage.playerInfoCard.ageYears", {
            age: playerData.age_category,
          })
        : "---",
    },
    {
      label: t("ReportPage.playerInfoCard.position"),
      value: playerData.position
        ? t(
            `ReportPage.playerInfoCard.positions.${
              POSITION_TRANSLATION_KEYS[playerData.position]
            }`,
            { defaultValue: playerData.position }
          )
        : "---",
    },
    {
      label: t("ReportPage.playerInfoCard.playerCode"),
      value: playerData.player_code || "---",
    },
    {
      label: t("ReportPage.playerInfoCard.subscriptionStatus"),
      value: (
        <span
          style={{
            backgroundColor: `${subscriptionColor}20`,
            color: subscriptionColor,
            padding: "5px 12px",
            borderRadius: "12px",
            fontWeight: "700",
            display: "inline-block",
          }}
        >
          {t(
            `ReportPage.playerInfoCard.subscriptionStatuses.${subscriptionStatus}`
          )}
        </span>
      ),
    },
    {
      label: t("ReportPage.playerInfoCard.subscriptionExpiry"),
      value: playerSubscription?.due_date
        ? formatDate(playerSubscription.due_date, i18n.language)
        : "---",
    },
  ];

  return (
    <div className="row mb-4">
      <div className="col-12">
        <section className="player-info-card">
          <div className="player-profile">
            <img
              src={playerData.avatar_url || "/assets/default-player.png"}
              alt={
                playerData.full_name ||
                playerData.name ||
                t("ReportPage.playerInfoCard.player")
              }
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = "/assets/default-player.png";
              }}
            />

            <div>
              <h3>
                {playerData.full_name ||
                  playerData.name ||
                  t("ReportPage.playerInfoCard.player")}
              </h3>
            </div>
          </div>

          <div className="player-data">
            {dataFields.map((item, index) => (
              <DataField
                key={index}
                label={item.label}
                value={item.value}
              />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
const DataField = ({ label, value }) => (
  <div className="data-item">
    <span>{label}</span>
    <strong>{value}</strong>
  </div>
);
export default PlayerInfoCard;