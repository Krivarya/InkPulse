import MainMenuPic from "../assets/MainMenuPic.svg";
import Menu_pic_1 from "../assets/main_page1.svg";
import Menu_pic_2 from "../assets/main_page2.svg";
import Menu_pic_3 from "../assets/main_page3.svg";
import Noize1 from "../assets/var1.png";
import "../App.css";
import "../components/Button.css";
import { useNavigate } from "react-router-dom";

function Home() {
    const navigate = useNavigate();
    const scrollDown500 = () => {
  window.scrollBy({
    top: 900,
    behavior: "smooth"
  });
};
  return (
    <>
      
      <div className="relative flex items-center justify-center w-auto h-auto">
        <div className="w-full min-w-full relative">
          <img className="w-full -z-10" src={MainMenuPic} alt="menu"></img>
          <img
            className="  absolute flex justify-end -bottom-90 -right-70 z-1 scale-50"
            src={Noize1}
            alt="menu"
          ></img>
        </div>

        <div className="absolute flex items-center flex-col tracking-[1px] gap-[-10px] w-auto h-auto">
          <div className="flex justify-center text-[32px] mt-51.25">
            {" "}
            найди своего мастера и дизайнера
          </div>
          <div className="text-[96px] font-bold tracking-[40px] -mt-4.75">
            {" "}
            INKPULSE
          </div>
          <button
            className="border-3 flex-none justify-center px-25 py-5 text-[32px] 
             transition-transform duration-300 hover:scale-103" onClick={scrollDown500}>
            перейти
          </button>
        </div>
      </div>

      <div className=" py-[80px] flex flex-col gap-[80px] items-center ">
        <div className="border-3 flex justify-start flex-row h-110 max-w-360 rounded-[19px]">
          <div className="text-[32px] px-23 py-6">
            <p>
              {" "}
              Вы заинтересованы в тату? Пытаетесь найти проверенного мастера в
              вашем городе или дизайнера, который создаст эскиз лично для Вас?
            </p>
            <p>
              INKPULSE - сайт, который Вам нужен! Мы собрали множество мастеров
              и дизайнеров на любой вкус, здесь Вы обязательно найдете то, что
              вам нужно!{" "}
            </p>
          </div>
          <img className="w-full px-2 py-2" src={Menu_pic_1} alt="menu"></img>
        </div>

        <div className="relative flex">
          <div>
            <p className="text-[48px] px-15"> мастера</p>
            <img className="w-full px-2 pt-1" src={Menu_pic_2} alt="menu"></img>
          </div>
          <div className="flex flex-col place-content-between pt-35 py-25 px-13 absolute w-full h-full">
            <div className=" w-140 text-[48px]">
              ВЫ РЕШИЛИСЬ НА ТАТУ И ИЩИТЕ МАСТЕРА?
            </div>
            <div className=" w-160 *: place-self-end text-[40px]">
              изучайте портфолио мастеров и удобно записывайтесь на сеанс
            </div>
            <button className="Button_1 border place-self-end mx-20" onClick={() => navigate("/masters")}>
              перейти
            </button>
          </div>
        </div>
        <div className="relative flex">
          <div>
            <p className="text-[48px] px-15"> дизайнеры</p>
            <img className="w-full px-2 pt-1" src={Menu_pic_3} alt="menu"></img>
          </div>
          <div className="flex flex-col place-content-between pt-35 py-25 px-13 absolute w-full h-full">
            <div className=" w-140 text-[48px]">
              ВАМ НУЖЕН ЭСКИЗ, КОТОРЫЙ ВЫ ХОТИТЕ НАБИТЬ?
            </div>
            <div className=" w-160 *: place-self-end text-[40px]">
              изучайте портфолио мастеров и удобно записывайтесь на сеанс
            </div>
            <button className="Button_1 border place-self-end mx-20" onClick={() => navigate("/designers")}>
              перейти
            </button>
          </div>
        </div>
      </div>
      
    </>
  );
}

export default Home;
