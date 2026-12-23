"""A LangChain / LangGraph agent that checks claims before it answers.

    pip install "searchfragments[langchain]" langgraph langchain-openai
    OPENAI_API_KEY=... python python/langchain_agent.py "Is the Great Wall visible from the Moon?"

Any LangChain chat model works. Search Fragments itself needs no API key.
"""

import sys

from langchain_openai import ChatOpenAI
from langgraph.prebuilt import create_react_agent
from searchfragments.langchain import SearchFragmentsToolkit

question = " ".join(sys.argv[1:]) or "Check this: Apollo 11 landed on the Moon in July 1969."

agent = create_react_agent(ChatOpenAI(model="gpt-5.4"), SearchFragmentsToolkit().get_tools())
result = agent.invoke({"messages": [("user", question)]})
print(result["messages"][-1].content)
