import Noize1 from "../assets/var1.png";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import {
  apiGetMasters,
  apiGetProfile,
  apiGetRatingsBatch,
  type UserDto,
  type ProfileDto,
  type UserRatingDto,
} from "../api/api";

function StarDisplay({ value }: { value: number }) {
  return (
    <span className="text-[#9747FF]">
      {"★".repeat(Math.round(value))}{"☆".repeat(5 - Math.round(value))}
    </span>
  );
}

function MasterCard({
  user,
  rating,
  navigate,
}: {
  user: UserDto;
  rating: UserRatingDto | undefined;
  navigate: (p: string) => void;
}) {
  const [profile, setProfile] = useState<ProfileDto | null>(null);

  useEffect(() => {
    apiGetProfile(user.id).then(setProfile).catch(() => {});
  }, [user.id]);

  const img1 = profile?.images[0]?.base64Data;
  const img2 = profile?.images[1]?.base64Data;
  const imgMain = profile?.images[2]?.base64Data;

  return (
    <div className="flex justify-end items-center gap-5 bg-[#121318] w-[1280px] h-[480px]">
      <div className=" flex flex-col w-[345px] items-center gap-5 ">
        <div className="border rounded-[100%] h-[173px] w-[173px] overflow-hidden flex items-center justify-center">
          {profile?.avatarBase64 ? (
            <img src={profile.avatarBase64} alt="avatar" className="w-full h-full object-cover" />
          ) : (
            <span className="opacity-40 text-sm">avatar</span>
          )}
        </div>
        <div className="text-[32px]">@{user.name}</div>
        <div className=" w-[345px] h-[180px] overflow-hidden">
          {img1 ? (
            <img src={img1} alt="работа" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center opacity-30 text-sm">нет фото</div>
          )}
        </div>
      </div>
      <div className=" flex flex-col w-[345px] items-center gap-5">
        <div className=" h-[175px] py-3 gap-0.5 tracking-[1.5px] w-full">
          {rating && rating.reviewCount > 0 ? (
            <p className="flex items-center gap-2 mb-1">
              <StarDisplay value={rating.averageRating} />
              <span className="text-[#9747FF] font-semibold ">{Math.round(rating.averageRating*10)/10}</span>
              <span className="text-[#555] text-sm">({rating.reviewCount})</span>
            </p>
          ) : (
            <p className="text-[#555] text-[19px] mb-1">нет оценок</p>
          )}
          <p className="mt-1 text-[19px] opacity-60 whitespace-pre-line line-clamp-4">{profile?.contacts || ""}</p>
        </div>
        <button className="Button_2  w-[345px]" onClick={() => navigate(`/profile/${user.id}`)}>
          Подробнее
        </button>
        <div className=" w-[345px] h-[180px] overflow-hidden">
          {img2 ? (
            <img src={img2} alt="работа" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center opacity-30 text-sm">нет фото</div>
          )}
        </div>
      </div>
      <div className=" flex flex-col w-[520px] h-[480px] overflow-hidden">
        {imgMain ? (
          <img src={imgMain} alt="работа" className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center opacity-30 text-sm">нет фото</div>
        )}
      </div>
    </div>
  );
}

function Masters() {
  const navigate = useNavigate();
  const [masters, setMasters] = useState<UserDto[]>([]);
  const [ratings, setRatings] = useState<UserRatingDto[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Пагинация
  const [currentPage, setCurrentPage] = useState(1);
  const MASTERS_PER_PAGE = 3;

  useEffect(() => {
    apiGetMasters()
      .then(async (users) => {
        setMasters(users);
        if (users.length > 0) {
          const r = await apiGetRatingsBatch(users.map((u) => u.id)).catch(() => []);
          setRatings(r);
        }
      })
      .catch(() => setMasters([]))
      .finally(() => setLoading(false));
  }, []);

  const getRating = (id: number) => ratings.find((r) => r.userId === id);
  
  // Вычисляем отображаемых мастеров для текущей страницы
  const indexOfLastMaster = currentPage * MASTERS_PER_PAGE;
  const indexOfFirstMaster = indexOfLastMaster - MASTERS_PER_PAGE;
  const currentMasters = masters.slice(indexOfFirstMaster, indexOfLastMaster);
  
  // Общее количество страниц
  const totalPages = Math.ceil(masters.length / MASTERS_PER_PAGE);
  
  // Функции для навигации по страницам
  const goToNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };
  
  const goToPrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <div className=" py-[110px] flex flex-col gap-[80px] items-center pb-16">
      <div className="relative w-full flex justify-start items-center px-25 gap-8">
        <button className="HeaderButton" onClick={() => navigate("/")}>
          <svg xmlns="http://www.w3.org/2000/svg" width="1.5em" height="2.7em" viewBox="0 0 12 24">
            <path d="M0 0h12v24H0z" fill="none" />
            <path fill="currentColor" fillRule="evenodd" d="m3.343 12l7.071 7.071L9 20.485l-7.778-7.778a1 1 0 0 1 0-1.414L9 3.515l1.414 1.414z"/>
          </svg>
        </button>
        <div className="flex py-1.5 text-[45px]"> мастера </div>
        <div className="grow border h-0"> </div>
        <img className="relative max-w-[100px] h-auto scale-550" src={Noize1} alt="menu" />
      </div>

      {loading && <div className="text-[24px] opacity-50">Загрузка...</div>}
      {!loading && masters.length === 0 && (
        <div className="text-[24px] opacity-50">Мастера пока не зарегистрированы</div>
      )}

      {currentMasters.map((user) => (
        <MasterCard key={user.id} user={user} rating={getRating(user.id)} navigate={navigate} />
      ))}

      {totalPages > 1 && (
        <div className="relative w-full flex justify-center items-center px-25 gap-5">
          {/* Кнопка "предыдущая" - показываем только если не на первой странице */}
          {currentPage > 1 && (
            <button className="HeaderButton" onClick={goToPrevPage}>
              <svg xmlns="http://www.w3.org/2000/svg" width="2em" height="2.7em" viewBox="0 0 20 24">
                <path d="M0 0h20v20H0z" fill="none" />
                <path fill="currentColor" d="M13 1l1.4 1.5L7 10l7.4 7.5L13 19l-9-9z"/>
              </svg>
            </button>
          )}
          
          <div className="flex py-1.5 text-[32px] gap-2">
            <span>{currentPage}</span>
            <span className="opacity-50">/</span>
            <span className="opacity-50">{totalPages}</span>
          </div>
          
          {currentPage < totalPages && (
            <button className="HeaderButton" onClick={goToNextPage}>
              <svg xmlns="http://www.w3.org/2000/svg" width="2em" height="2.7em" viewBox="0 0 20 24">
                <path d="M0 0h20v20H0z" fill="none" />
                <path fill="currentColor" d="M7 1L5.6 2.5L13 10l-7.4 7.5L7 19l9-9z"/>
              </svg>
            </button>
          )}
        </div>
      )}
      
      {totalPages === 1 && masters.length > 0 && (
        <div className="h-20"></div>
      )}
    </div>
  );
}

export default Masters;