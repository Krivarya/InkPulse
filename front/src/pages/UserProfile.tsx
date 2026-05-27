import Noize1 from "../assets/var1.png";
import { useNavigate, useParams } from "react-router-dom";
import ImageGallery from "../components/Scroll";
import type { GalleryItem } from "../types/GalleryItem";
import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import {
  apiGetProfile,
  apiGetReviews,
  apiCreateReview,
  apiUpdateReview,
  apiDeleteReview,
  type ProfileDto,
  type ReviewDto,
} from "../api/api";
import { Avatar } from "../components/Avatar";
import { Spinner } from "../components/Spinner";

function StarRating({
  value,
  onChange,
  readonly = false,
}: {
  value: number;
  onChange?: (v: number) => void;
  readonly?: boolean;
}) {
  const [hovered, setHovered] = useState(0);
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={readonly}
          onClick={() => !readonly && onChange?.(star)}
          onMouseEnter={() => !readonly && setHovered(star)}
          onMouseLeave={() => !readonly && setHovered(0)}
          className={`text-2xl transition-colors leading-none ${readonly ? "cursor-default" : "cursor-pointer hover:scale-110"} ${
            star <= (hovered || value) ? "text-[#9747FF]" : "text-[#444]"
          }`}
        >
          ★
        </button>
      ))}
    </div>
  );
}

function ReviewCard({
  review,
  isOwn,
  onUpdated,
  onDeleted,
}: {
  review: ReviewDto;
  isOwn: boolean;
  onUpdated: (r: ReviewDto) => void;
  onDeleted: (id: number) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [editRating, setEditRating] = useState(review.rating);
  const [editText, setEditText] = useState(review.text);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      const updated = await apiUpdateReview(review.id, editRating, editText);
      onUpdated(updated);
      setEditing(false);
    } catch (e: any) {
      alert(e.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Удалить отзыв?")) return;
    setDeleting(true);
    try {
      await apiDeleteReview(review.id);
      onDeleted(review.id);
    } catch (e: any) {
      alert(e.message);
      setDeleting(false);
    }
  };

  const date = new Date(review.createdAt).toLocaleDateString("ru-RU", {
    day: "numeric", month: "long", year: "numeric",
  });

  return (
    <div className="bg-[#1B1D24] rounded-2xl px-6 py-5 flex flex-col gap-3 border border-[#2A2D36]">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="text-white font-semibold">{review.authorName}</div>
          <div className="text-[19px] text-[#555]">{date}</div>
        </div>
        <div className="flex items-center gap-2">
          {editing
            ? <StarRating value={editRating} onChange={setEditRating} />
            : <StarRating value={review.rating} readonly />
          }
          {isOwn && !editing && (
            <div className="flex gap-2 ml-2">
              <button
                onClick={() => { setEditRating(review.rating); setEditText(review.text); setEditing(true); }}
                className="text-[19px] text-[#9747FF] hover:text-white transition-colors px-2 py-1 border border-[#9747FF] rounded-lg"
              >
                изменить
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="text-[19px] text-red-400 hover:text-white transition-colors px-2 py-1 border border-red-400 rounded-lg disabled:opacity-50 flex items-center gap-1"
              >
                {deleting && <Spinner size={12} />}
                удалить
              </button>
            </div>
          )}
        </div>
      </div>

      {editing ? (
        <div className="flex flex-col gap-3">
          <textarea
            className="bg-[#121318] border border-[#2A2D36] rounded-lg px-4 py-2 text-white resize-none h-[80px] focus:outline-none focus:border-[#9747FF] transition-colors"
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
          />
          <div className="flex gap-3 justify-end">
            <button
              onClick={() => setEditing(false)}
              className="text-[19px] px-4 py-2 border border-[#2A2D36] rounded-lg hover:border-white transition-colors"
            >
              отмена
            </button>
            <button
              onClick={handleSave}
              disabled={saving || !editText.trim()}
              className="text-[19px] px-4 py-2 bg-[#553D79] rounded-lg text-black hover:text-white transition-colors disabled:opacity-50 flex items-center gap-2"
            >
              {saving && <Spinner size={14} />}
              сохранить
            </button>
          </div>
        </div>
      ) : (
        <p className="text-[#ccc] text-[19px] leading-relaxed">{review.text}</p>
      )}
    </div>
  );
}

function ReviewForm({
  targetUserId,
  onCreated,
}: {
  targetUserId: number;
  onCreated: (r: ReviewDto) => void;
}) {
  const [rating, setRating] = useState(5);
  const [text, setText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) { setError("Напишите что-нибудь"); return; }
    setSubmitting(true);
    setError("");
    try {
      const r = await apiCreateReview(targetUserId, rating, text);
      onCreated(r);
      setText("");
      setRating(5);
    } catch (e: any) {
      setError(e.message || "Ошибка");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-[#1B1D24] rounded-2xl px-6 py-5 border border-[#2A2D36] flex flex-col gap-4">
      <div className="text-white font-semibold">Оставить отзыв</div>
      <div className="flex items-center gap-3 text-[19px]">
        <span className="text-[19px] text-[#999]">Оценка:</span>
        <StarRating value={rating} onChange={setRating} />
      </div>
      <textarea
        className="bg-[#121318] border border-[#2A2D36] rounded-lg px-4 py-3 text-white resize-none h-[100px] focus:outline-none focus:border-[#9747FF] transition-colors placeholder:text-[#444] "
        placeholder="Поделитесь впечатлениями..."
        value={text}
        onChange={(e) => { setText(e.target.value); setError(""); }}
      />
      {error && <p className="text-red-400 text-sm">{error}</p>}
      <div className="flex justify-end">
        <button
          type="submit"
          disabled={submitting || !text.trim()}
          className="w-[200px] bg-[#553D79] text-black py-3 rounded-4xl font-semibold hover:text-white transition-colors disabled:opacity-50 flex items-center justify-center gap-2 text-[19px]"
        >
          {submitting && <Spinner />}
          Отправить
        </button>
      </div>
    </form>
  );
}

// ── Главная страница ──────────────────────────────────────────────────────────

function UserProfile() {
  const { id } = useParams<{ id: string }>();
  const userId = Number(id);
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();

  const [profile, setProfile] = useState<ProfileDto | null>(null);
  const [reviews, setReviews] = useState<ReviewDto[]>([]);
  const [loading, setLoading] = useState(true);

  const isOwner = currentUser?.id === userId;

  useEffect(() => {
    Promise.all([apiGetProfile(userId), apiGetReviews(userId)])
      .then(([p, r]) => { setProfile(p); setReviews(r); })
      .catch(() => navigate("/error"))
      .finally(() => setLoading(false));
  }, [userId, navigate]);

  if (loading) {
    return (
      <div className="flex items-center justify-center pt-[200px]">
        <div className="text-[24px] opacity-50">Загрузка...</div>
      </div>
    );
  }

  if (!profile) return null;

  const galleryItems: GalleryItem[] = profile.images.map((img) => ({
    id: img.id, image: img.base64Data, title: "",
  }));

  const avgRating = reviews.length
    ? Math.round((reviews.reduce((s, r) => s + r.rating, 0) / reviews.length) * 10) / 10
    : null;

  const myReview = currentUser ? reviews.find((r) => r.authorId === currentUser.id) : undefined;
  const canLeaveReview = currentUser && !isOwner && !myReview;

  return (
    <div className="flex items-center justify-center px-40 pt-[100px] pb-20">
      <img
        className="absolute flex justify-end -top-50 -right-90 -z-1 scale-50"
        src={Noize1}
        alt="menu"
      />
      <div className="flex flex-col max-w-[1120px] w-full gap-8">

        {/* Кнопка назад */}
        <button
          className="HeaderButton self-start flex items-center gap-2 text-[19px] opacity-70 hover:opacity-100 transition-opacity"
          onClick={() => navigate(-1)}
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="1.5em" height="2em" viewBox="0 0 12 24">
            <path d="M0 0h12v24H0z" fill="none" />
            <path fill="currentColor" fillRule="evenodd" d="m3.343 12l7.071 7.071L9 20.485l-7.778-7.778a1 1 0 0 1 0-1.414L9 3.515l1.414 1.414z"/>
          </svg>
          назад
        </button>

        {/* Шапка профиля */}
        <div className="bg-[#121318] flex flex-col gap-5 py-5 px-5">
          <div className="flex flex-row gap-5">
            <div className="flex flex-col justify-center items-center gap-5">
              <Avatar src={profile.avatarBase64} size={173} isEditable={isOwner} />
              {isOwner && (
                <button className="Button_3" onClick={() => navigate("/cabinet_edit")}>
                  редактировать
                </button>
              )}
            </div>
            <div className="flex flex-col w-full gap-1">
              <div className="flex items-center gap-4 flex-wrap">
                <div className="text-[32px]">{profile.user.name}</div>
                {avgRating !== null && (
                  <div className="flex items-center gap-1">
                    <span className="text-[#9747FF] text-2xl">★</span>
                    <span className="text-xl font-semibold text-[#9747FF]">{avgRating}</span>
                    <span className="text-sm text-[#555] ml-1">({reviews.length})</span>
                  </div>
                )}
              </div>
              <div className="text-[#777]">{profile.user.email}</div>
              <div className="border h-0 mt-1"></div>
              <div className="mt-1 text-[#888]">О себе:</div>
              <div className="text-white">{profile.description || "—"}</div>
            </div>
          </div>

          {/* Контакты + галерея */}
          <div className="flex flex-row relative w-full justify-start items-center gap-5">
            <div className="max-w-[317px]">
              <div className="bg-white h-[282px] flex flex-col gap-3 w-[317px] rounded-2xl overflow-y-scroll text-black font-black px-5 py-5 whitespace-pre-wrap">
                {profile.contacts || "Контакты не указаны"}
              </div>
            </div>
            <div className="flex-1">
              <div className="flex flex-row gap-5 relative justify-start items-center pl-16 pr-16">
                <div>Галерея работ</div>
                <div className="grow border h-0"></div>
              </div>
              <div className="max-w-[700px]">
                <ImageGallery galleryItems={galleryItems} isEditable={false} />
              </div>
            </div>
          </div>
        </div>

        {/* Секция отзывов */}
        <div className="flex flex-col gap-5">
          <div className="flex items-center gap-5 flex-wrap">
            <div className="text-[28px]">Отзывы</div>
            {avgRating !== null ? (
              <div className="flex items-center gap-2">
                <StarRating value={Math.round(avgRating)} readonly />
                <span className="text-[#9747FF] font-semibold">{avgRating}</span>
                <span className="text-[#555] text-sm">/ {reviews.length} {reviews.length === 1 ? "отзыв" : reviews.length < 5 ? "отзыва" : "отзывов"}</span>
              </div>
            ) : (
              <span className="text-[#555] text-sm">пока нет оценок</span>
            )}
            <div className="grow border h-0"></div>
          </div>

          {canLeaveReview && (
            <ReviewForm targetUserId={userId} onCreated={(r) => setReviews((prev) => [r, ...prev])} />
          )}

          {!currentUser && (
            <div className="text-[#555] text-sm text-center py-4">
              <a href="/login" className="text-[#9747FF] hover:underline">Войдите</a>, чтобы оставить отзыв
            </div>
          )}
          {isOwner && (
            <div className="text-[#555] text-[19px] text-center py-2">Это ваш профиль</div>
          )}
          {!isOwner && currentUser && myReview && (
            <div className="text-[#555] text-[19px] text-center py-2">Вы уже оставили отзыв. Найдите его ниже, чтобы изменить.</div>
          )}

          {reviews.length === 0 ? (
            <div className="text-[#555] text-center py-8 ">Отзывов пока нет</div>
          ) : (
            <div className="flex flex-col gap-4">
              {reviews.map((r) => (
                <ReviewCard
                  key={r.id}
                  review={r}
                  isOwn={currentUser?.id === r.authorId}
                  onUpdated={(updated) => setReviews((prev) => prev.map((x) => x.id === updated.id ? updated : x))}
                  onDeleted={(id) => setReviews((prev) => prev.filter((x) => x.id !== id))}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default UserProfile;
