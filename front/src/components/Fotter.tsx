import "./Header.css";
import logo from "../assets/logo.svg";
import { useNavigate } from "react-router-dom";

function Footer({children}:{children:any}) {
    const navigate = useNavigate();
    return (
        <>
    
      <div className="w-full h-[80px] bg-[#121318] relative flex justify-start px-10 gap-8">
                
        {children}
        <button className="HeaderButton " onClick={() => navigate("/error")}>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="2em"
            height="2em"
            viewBox="0 0 24 24"
          >
            <path d="M0 0h24v24H0z" fill="none" />
            <path
              fill="none"
              stroke="currentColor"
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="1.5"
              d="M21 5L2 12.5l7 1M21 5l-2.5 15L9 13.5M21 5L9 13.5m0 0V19l3.249-3.277"
            />
          </svg>
        </button>
        
        {/* <button className="HeaderButton  px-4" onClick={() => navigate("/masters")}> вопросы</button> */}
        <button className="HeaderButton  px-4" onClick={() => navigate("/error")}> обратная свзяь +8 800 555 35 35</button>
        <div className="grow"> </div>
        <button onClick={() => navigate("/")}>
          <div className="flex flex-row ">
            {" "}
            <img src={logo} alt="logo" />
            <div className="flex justify-start flex-col text-[18px] tracking-[1.5px] gap-[-10px]">
              <div className="text-[45px] tracking-[14px]"> INKPULSE </div>
              <div className="mt-[-19px]"> Искусство, которое чувствуется </div>
            </div>
          </div>
        </button>
      </div>
    </>
  );
}

export default Footer;
