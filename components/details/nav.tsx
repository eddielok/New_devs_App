'use client'
import { CloseButton, Menu, MenuButton, MenuItems } from "@headlessui/react";
import { ChevronDown } from "lucide-react";

/* eslint-disable @next/next/no-img-element */
export default function Nav(){
  return(
    <nav className="fixed w-full bg-white top-0 left-0 right-0 z-10 py-5 border-b border-foreground/10">
      <div className="mx-auto px-5 flex flex-row justify-between items-center md:px-12">
        <a href='#' className="font-bold text-primary">
          <img src='https://book.flexliving.com/images/logo_flexliving_filaire_svg.svg?_wwcv=272' alt="FlexLiving" className="w-36 md:w-40"/>
        </a>

        <div className="relative text-sm">
          <Menu>
            <MenuButton className={'outline-none flex flex-row items-center font-medium gap-2 cursor-pointer'}>
              <span className="text-primary">👋 Hello Caleb-Livingstone</span>
              <ChevronDown className="size-3.5 text-foreground"/>
            </MenuButton>

            <MenuItems anchor='bottom' className={'text-sm outline-none font-medium w-40 bg-white mt-6 p-3'}>
              <CloseButton>Log Out</CloseButton>
            </MenuItems>
          </Menu>
        </div>
      </div>
    </nav>
  );
}