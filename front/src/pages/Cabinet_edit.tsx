import Noize1 from "../assets/var1.png";
import { useNavigate } from "react-router-dom";
import ImageGallery from "../components/Scroll";
import type { GalleryItem } from "../types/GalleryItem";
import { useState, useEffect, useRef } from "react";
import { useAuth } from "../context/AuthContext";
import {
  apiGetProfile,
  apiUpdateMyProfile,
  apiAddImage,
  apiDeleteImage,
  compressImage,
  type ProfileDto,
} from "../api/api";
import { Spinner } from "../components/Spinner";
import { Avatar } from "../components/Avatar";

function Cabinet_edit() {
  const { user, isLoading: authLoading } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [profile, setProfile] = useState<ProfileDto | null>(null);
  const [description, setDescription] = useState("");
  const [contacts, setContacts] = useState("");
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([]);

  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    if (authLoading) return;
    if (!user) { navigate("/login"); return; }

    apiGetProfile(user.id)
      .then((p) => {
        setProfile(p);
        setDescription(p.description);
        setContacts(p.contacts);
        setGalleryItems(
          p.images.map((img) => ({ id: img.id, image: img.base64Data, title: "" }))
        );
      })
      .finally(() => setLoadingProfile(false));
  }, [user, authLoading, navigate]);

  const handleSave = async () => {
    setSaving(true);
    setSaveError("");
    try {
      await apiUpdateMyProfile(description, contacts);
      navigate("/cabinet");
    } catch (err: any) {
      setSaveError(err.message || "Ошибка сохранения");
    } finally {
      setSaving(false);
    }
  };

  const handleAddImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const { base64, mimeType } = await compressImage(file);
      const img = await apiAddImage(base64, mimeType);
      setGalleryItems((prev) => [...prev, { id: img.id, image: img.base64Data, title: "" }]);
    } catch (err: any) {
      alert("Ошибка загрузки: " + (err.message || "неизвестная ошибка"));
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleDeleteItem = async (id: number) => {
    try {
      await apiDeleteImage(id);
      setGalleryItems((prev) => prev.filter((item) => item.id !== id));
    } catch (err: any) {
      alert("Ошибка удаления: " + (err.message || "неизвестная ошибка"));
    }
  };

  if (authLoading || loadingProfile) {
    return (
      <div className="flex items-center justify-center pt-[200px]">
        <div className="text-[24px] opacity-50">Загрузка...</div>
      </div>
    );
  }

  if (!user || !profile) return null;

  return (
    <div className=" flex flex-col items-center justify-center px-40 pt-[100px]">
      <img
        className="  absolute flex justify-end -top-50 -right-90 -z-1 scale-50"
        src={Noize1}
        alt="menu"
      ></img>
      <div className=" bg-[#121318] flex flex-col max-w-[1120px] gap-5 py-5 px-5">
        <div className=" flex flex-row gap-5">
          <div className=" flex flex-col justify-center items-center gap-5">
           
            <Avatar
              src={profile.avatarBase64}
              size={173}
              isEditable={true}
            />
            <div className="text-xs opacity-50 text-center w-[173px]">нажмите на фото для смены</div>
            <button
              className="Button_3 w-[275px] flex justify-center items-center gap-2 disabled:opacity-60"
              onClick={handleSave}
              disabled={saving}
            >
              {saving && <Spinner />}
              {saving ? "Сохранение..." : "сохранить"}
            </button>
            {saveError && <p className="text-red-500 text-xs text-center">{saveError}</p>}
          </div>
          <div className=" flex flex-col w-full gap-1">
            <div className="text-[32px]">{user.name}</div>
            <div>{user.email}</div>
            <div className="border h-0"></div>
            <div className="flex"> О себе:</div>
            <textarea
              className="border bg-[#1E1E24] text-white px-3 py-2 rounded-lg resize-none h-[80px]"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Расскажите о себе..."
            />
          </div>
        </div>
        <div className=" flex flex-row relative w-full justify-start items-center gap-5">
          <div className="max-w-[317px]">
              <textarea
                className="bg-white h-[282px] flex flex-col gap-3 w-[317px] rounded-2xl overflow-y-scroll text-black font-black px-5 py-5"
                value={contacts}
                onChange={(e) => setContacts(e.target.value)}
                placeholder="Контактная информация..."
              />
          </div>
          <div>
            <div className=" flex flex-row gap-5 relative max-w-[1120px] justify-start items-center pl-16 pr-16">
              <div className="flex flex-row gap-3 items-center">
                Моя галерея
                <button
                  className="EditButton flex justify-self-center items-center gap-1 px-3 py-1 text-sm disabled:opacity-60"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploadingImage}
                >
                  {uploadingImage ? <Spinner size={14} /> : "+ фото"}
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleAddImage}
                />
              </div>
              <div className="grow border h-0"></div>
            </div>
            <div className="max-w-[700px]">
              <ImageGallery
                galleryItems={galleryItems}
                isEditable={true}
                onDeleteItem={handleDeleteItem}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Cabinet_edit;
