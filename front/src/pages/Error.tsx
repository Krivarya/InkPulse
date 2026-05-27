import { useState } from "react";
import { useNavigate } from "react-router-dom";
import InputItem from "../components/InputItem";
import Noize1 from "../assets/var1.png";
import Kitty from "../assets/Kitty.png"

function Error() {
  const navigate = useNavigate();
  
  return (
    <div className="px-4 pt-[100px] flex items-center justify-center">
      <img
        className="absolute flex justify-end -top-50 -right-90 -z-10 scale-50"
        src={Noize1}
        alt="menu"
      />
      <div className="relative bg-[#121318] flex max-w-[642px] gap-5 py-[80px]">
        <img
          className="absolute z-1 flex justify-end bottom-1 pl-75 py-8 scale-100 pointer-events-none"
          src={Kitty}
          alt="kotik"
        />
        <div className="flex flex-col gap-40 justify-center w-[640px]">
          <div className="text-[32px] px-[80px]">
            Ну тут наши полномочия все, попробуйте помочь себе сами
          </div>
          <div className="flex flex-row gap-3 z-10 pl-[30px] relative">
            <button 
              className="HeaderButton relative z-20" 
              onClick={() => navigate(-1)}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="1.5em"
                height="2.4em"
                viewBox="0 0 12 24"
              >
                <path d="M0 0h12v24H0z" fill="none" />
                <path
                  fill="currentColor"
                  fillRule="evenodd"
                  d="m3.343 12l7.071 7.071L9 20.485l-7.778-7.778a1 1 0 0 1 0-1.414L9 3.515l1.414 1.414z"
                />
              </svg>
            </button>
            <div className="text-[19px] relative z-10">
              <p>Ладно, не огорчайтесь,</p>
              <p>вернитесь на прошлую страницу</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Error;