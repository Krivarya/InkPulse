import Noize1 from "../assets/var1.png";
import { useNavigate } from "react-router-dom";
import ImageGallery from "../components/Scroll";
import type { GalleryItem } from "../types/GalleryItem";
import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { apiGetProfile, type ProfileDto } from "../api/api";
import { Avatar } from "../components/Avatar";

function Cabinet() {
  const { user, logout, isLoading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useState<ProfileDto | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user) { navigate("/login"); return; }
    if (user.accountType === 0) { navigate("/Cabinet_user"); return; }

    apiGetProfile(user.id)
      .then(setProfile)
      .catch(() => setProfile(null))
      .finally(() => setLoadingProfile(false));
  }, [user, authLoading, navigate]);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  if (authLoading || loadingProfile) {
    return (
      <div className="flex items-center justify-center pt-[200px]">
        <div className="text-[24px] opacity-50">Загрузка...</div>
      </div>
    );
  }

  if (!user || !profile) return null;

  const galleryItems: GalleryItem[] = profile.images.map((img) => ({
    id: img.id,
    image: img.base64Data,
    title: "",
  }));

  return (
    <div className=" flex items-center justify-center px-40 pt-[100px]">
      <img
        className="  absolute flex justify-end -top-50 -right-90 -z-1 scale-50"
        src={Noize1}
        alt="menu"
      ></img>
      <div className=" bg-[#121318] flex flex-col max-w-[1120px] gap-5 py-5 px-5">
        <div className=" flex flex-row gap-5">
          <div className=" flex flex-col justify-center items-center gap-5">
       
            <Avatar src={profile.avatarBase64} size={173} isEditable={false} />
            <button
              className="Button_3"
              onClick={() => navigate("/cabinet_edit")}
            >
              редактировать
            </button>
          </div>
          <div className=" flex flex-col w-full gap-1">
            <div className="text-[32px]">{user.name}</div>
            <div>{user.email}</div>
            <div className="border h-0"></div>
            <div className=""> О себе:</div>
            <div className="">{profile.description || "—"}</div>
          </div>
        </div>
        <div className=" flex flex-row relative w-full justify-start items-center gap-5">
          <div className="max-w-[317px]">
            <div className="bg-white h-[282px] flex flex-col gap-3 w-[317px] rounded-2xl overflow-y-scroll text-black font-black px-5 py-5 whitespace-pre-wrap">
              {profile.contacts || "Контакты не указаны"}
            </div>
          </div>
          <div>
            <div className=" flex flex-row gap-5 relative max-w-[1120px] justify-start items-center pl-16 pr-16">
              <div> Моя галерея</div>
              <div className="grow border h-0"></div>
            </div>
            <div className="max-w-[700px]">
              <ImageGallery galleryItems={galleryItems} isEditable={false} />
            </div>
          </div>
        </div>

        <div className="flex w-full">
          <button
            className="Button_3 top-5 mt-5 py-1 text-sm z-10"
            onClick={handleLogout}
          >
            Выйти из аккаунта
          </button>
        </div>
      </div>
    </div>
  );
}

export default Cabinet;
