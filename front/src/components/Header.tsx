import "./Header.css";
import logo from '../assets/logo.svg';
import HeaderButton1 from "./HeaderButton1";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Header() {
  const navigate = useNavigate();
  const { user } = useAuth();

  // Кабинет: обычный пользователь → Cabinet_user, мастер/дизайнер → cabinet, не авторизован → login
  const handleCabinet = () => {
    if (!user) { navigate("/login"); return; }
    navigate(user.accountType === 0 ? "/Cabinet_user" : "/cabinet");
  };

  return (
    <>
      <div className="w-full h-[80px] bg-[#121318]  flex justify-end px-10 gap-8 sticky top-0 z-10">
       
        <button onClick={() => navigate("/")}><div className="flex flex-row "> <img src={logo} alt="logo" />
        <div className="flex justify-start flex-col text-[18px] tracking-[1.5px] gap-[-10px]"> 
          <div className="text-[45px] tracking-[14px]"> INKPULSE </div>
          <div className="mt-[-19px]"> Искусство, которое чувствуется </div> 
        </div>
        </div></button>
        <div className="grow"> </div>
        <button className="HeaderButton  px-4" onClick={() => navigate("/masters")}> мастера</button>
        <button className="HeaderButton  px-4" onClick={() => navigate("/designers")}> дизайнеры</button>
        <button className="HeaderButton  px-4" onClick={handleCabinet}> личный кабинет</button>
         {/* <HeaderButton1 /> */}
      </div>
    </>
  );
}

export default Header;
