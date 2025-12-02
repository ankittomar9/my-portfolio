
const Header=()=>{
    return(
      <nav className="flex bg-bgColor h-[15vh] px-1 dm-mono-regular justify-between items-center ">
      <IconHexagonLetterA size={50} className="text-primaryColor"/>


        <div className="flex gap-4">

          <a className=" text-textColor hover:text-primaryColor" href="#about" >About</a>
          <a className=" text-textColor hover:text-primaryColor" href="#work" >Work</a>
          <a className=" text-textColor hover:text-primaryColor" href="#experience" >Experience</a>
          <a className=" text-textColor hover:text-primaryColor" href="#skills" >Skills</a>
           <a className=" text-textColor hover:text-primaryColor" href="#contact" >Contact</a>
        
        </div>

      </nav>
    );
}

export default Header;