import React, { useState, useRef } from "react";
import Editor from "@monaco-editor/react";

const templates = {
  "React Native": `import React from 'react';\nimport { Text, View } from 'react-native';\nexport default function App(){\n  return (<View style={{flex:1,alignItems:'center',justifyContent:'center'}}><Text>Hello, Android!</Text></View>);\n}`,
  "Flutter": `import 'package:flutter/material.dart';\nvoid main() => runApp(MyApp());\nclass MyApp extends StatelessWidget {\n  @override\n  Widget build(BuildContext context) {\n    return MaterialApp(home: Scaffold(appBar: AppBar(title: Text('Flutter Android Preview')), body: Center(child: Text('Hello, Android from Flutter!'))));\n  }\n}`,
  "Native Kotlin": `package com.example.aiandroidapp\nimport android.os.Bundle\nimport androidx.appcompat.app.AppCompatActivity\nimport android.widget.TextView\nclass MainActivity : AppCompatActivity() {\n  override fun onCreate(savedInstanceState: Bundle?) {\n    super.onCreate(savedInstanceState)\n    val tv = TextView(this)\n    tv.text = "Hello, Android (Kotlin)!"\n    setContentView(tv)\n  }\n}`
};

export default function App() {
  const [files, setFiles] = useState({ "App.js": templates["React Native"] });
  const [activeFile, setActiveFile] = useState("App.js");
  const [aiOutput, setAiOutput] = useState("");
  const editorRef = useRef(null);

  const handleEditorMount = (editor) => (editorRef.current = editor);
  const updateFile = (code) => setFiles((p) => ({ ...p, [activeFile]: code }));

  const sendAiReview = async () => {
    const payload = { filename: activeFile, code: files[activeFile], type: detectLanguage(activeFile) };
    const res = await fetch('/api/review', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    setAiOutput(data.review || 'No output');
    if (data.patch) applyPatch(data.patch);
  };

  const applyPatch = (patch) => {
    setFiles((prev) => ({ ...prev, [activeFile]: patch }));
  };

  const createFromTemplate = (type) => {
    const name = prompt('Nama file', type === 'Flutter' ? 'main.dart' : type === 'Native Kotlin' ? 'MainActivity.kt' : 'App.js');
    if (!name) return;
    setFiles((p) => ({ ...p, [name]: templates[type] }));
    setActiveFile(name);
  };

  return (
    <div className="h-screen flex">
      <aside className="w-64 border-r p-3 bg-gray-50">
        <h2 className="font-bold mb-2">Files</h2>
        {Object.keys(files).map((f) => (
          <button key={f} onClick={() => setActiveFile(f)} className={`block w-full text-left p-1 ${f === activeFile ? 'bg-white shadow' : ''}`}>{f}</button>
        ))}
        <h3 className="mt-4 font-bold">Templates</h3>
        {Object.keys(templates).map((t) => (
          <button key={t} className="block w-full text-left p-1 bg-blue-100 mt-1" onClick={() => createFromTemplate(t)}>{t}</button>
        ))}
        <button className="w-full mt-4 p-2 bg-indigo-600 text-white" onClick={sendAiReview}>AI Review & Apply Patch</button>
      </aside>
      <main className="flex-1 flex flex-col">
        <Editor height="80%" language={detectLanguage(activeFile)} value={files[activeFile]} onMount={handleEditorMount} onChange={updateFile} />
        <div className="h-1/5 border-t p-2 overflow-auto bg-white">
          <pre>{aiOutput}</pre>
        </div>
      </main>
    </div>
  );
}

function detectLanguage(filename) {
  const ext = filename.split('.').pop();
  if (ext === 'js') return 'javascript';
  if (ext === 'dart') return 'dart';
  if (ext === 'kt') return 'kotlin';
  return 'plaintext';
}
