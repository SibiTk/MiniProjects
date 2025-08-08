import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";


import Palette from "../../components/Palette/Palette";

import Pencil from "../../assets/images/Pencil.png";
import PaletteImg from "../../assets/images/Color Palette.png";
import "./generator.css";

const Generator = () => {
  return (
    <>
      <ToastContainer style={{ fontSize: "1.6rem", textAlign: "center" }} />
      <div className="generator">
       
        <Palette />
      
        <img
          src={Pencil}
          alt="Background Pencil"
          className="absoluteImg pencilImg"
        />
        <img
          src={PaletteImg}
          alt="Background Palette"
          className="absoluteImg paletteImg"
        />
      </div>
    </>
  );
};

export default Generator;
