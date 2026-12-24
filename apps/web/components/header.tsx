import { HeaderNav } from "./header-nav";
import { Logo } from "./logo";

const Header = () => {
  return (
    <header className="px-4 py-3 lg:py-4">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between">
        <Logo />
        <HeaderNav />
      </div>
    </header>
  );
};

export default Header;
