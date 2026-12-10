import { useState } from 'react'
import './App.css'
import { Show, SignInButton, SignUpButton, UserButton } from "@clerk/react";

function App() {
  return (
    <>
      <div>
        <h1>Pingr</h1>
      </div>

      <header>
        <Show when="signed-out">
          <SignInButton mode="modal" />
          <SignUpButton mode="modal" />
        </Show>
        <Show when="signed-in">
          <UserButton mode="modal" />
        </Show>
      </header>
    </>
  );
}

export default App
