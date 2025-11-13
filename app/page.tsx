'use client'

import { useState, useEffect } from 'react'

interface Option {
  id: string
  text: string
  votes: number
}

interface Poll {
  id: string
  question: string
  options: Option[]
}

export default function Home() {
  const [polls, setPolls] = useState<Poll[]>([])
  const [votedPolls, setVotedPolls] = useState<Set<string>>(new Set())
  const [newPollQuestion, setNewPollQuestion] = useState('')
  const [newPollOptions, setNewPollOptions] = useState(['', ''])

  useEffect(() => {
    const savedPolls = localStorage.getItem('polls')
    const savedVotes = localStorage.getItem('votedPolls')

    if (savedPolls) {
      setPolls(JSON.parse(savedPolls))
    } else {
      const defaultPolls: Poll[] = [
        {
          id: '1',
          question: 'What is your favorite programming language?',
          options: [
            { id: '1a', text: 'JavaScript', votes: 0 },
            { id: '1b', text: 'Python', votes: 0 },
            { id: '1c', text: 'TypeScript', votes: 0 },
            { id: '1d', text: 'Go', votes: 0 },
          ],
        },
        {
          id: '2',
          question: 'Best time to code?',
          options: [
            { id: '2a', text: 'Morning', votes: 0 },
            { id: '2b', text: 'Afternoon', votes: 0 },
            { id: '2c', text: 'Evening', votes: 0 },
            { id: '2d', text: 'Night', votes: 0 },
          ],
        },
      ]
      setPolls(defaultPolls)
      localStorage.setItem('polls', JSON.stringify(defaultPolls))
    }

    if (savedVotes) {
      setVotedPolls(new Set(JSON.parse(savedVotes)))
    }
  }, [])

  const handleVote = (pollId: string, optionId: string) => {
    if (votedPolls.has(pollId)) return

    const updatedPolls = polls.map((poll) => {
      if (poll.id === pollId) {
        return {
          ...poll,
          options: poll.options.map((option) =>
            option.id === optionId
              ? { ...option, votes: option.votes + 1 }
              : option
          ),
        }
      }
      return poll
    })

    setPolls(updatedPolls)
    localStorage.setItem('polls', JSON.stringify(updatedPolls))

    const newVotedPolls = new Set(votedPolls).add(pollId)
    setVotedPolls(newVotedPolls)
    localStorage.setItem('votedPolls', JSON.stringify(Array.from(newVotedPolls)))
  }

  const getTotalVotes = (options: Option[]) => {
    return options.reduce((sum, option) => sum + option.votes, 0)
  }

  const getPercentage = (votes: number, total: number) => {
    if (total === 0) return 0
    return Math.round((votes / total) * 100)
  }

  const handleAddOption = () => {
    setNewPollOptions([...newPollOptions, ''])
  }

  const handleRemoveOption = (index: number) => {
    if (newPollOptions.length > 2) {
      setNewPollOptions(newPollOptions.filter((_, i) => i !== index))
    }
  }

  const handleOptionChange = (index: number, value: string) => {
    const updated = [...newPollOptions]
    updated[index] = value
    setNewPollOptions(updated)
  }

  const handleCreatePoll = () => {
    if (!newPollQuestion.trim()) return

    const validOptions = newPollOptions.filter(opt => opt.trim() !== '')
    if (validOptions.length < 2) return

    const newPoll: Poll = {
      id: Date.now().toString(),
      question: newPollQuestion,
      options: validOptions.map((text, index) => ({
        id: `${Date.now()}-${index}`,
        text,
        votes: 0,
      })),
    }

    const updatedPolls = [...polls, newPoll]
    setPolls(updatedPolls)
    localStorage.setItem('polls', JSON.stringify(updatedPolls))

    setNewPollQuestion('')
    setNewPollOptions(['', ''])
  }

  return (
    <div className="container">
      <div className="header">
        <h1>Vote Now</h1>
        <p>Share your opinion on various topics</p>
      </div>

      {polls.map((poll) => {
        const totalVotes = getTotalVotes(poll.options)
        const hasVoted = votedPolls.has(poll.id)

        return (
          <div key={poll.id} className="poll-card">
            <h2 className="poll-question">{poll.question}</h2>
            <div className="options">
              {poll.options.map((option) => {
                const percentage = getPercentage(option.votes, totalVotes)
                return (
                  <div
                    key={option.id}
                    className={`option ${hasVoted ? 'voted' : ''}`}
                  >
                    <button
                      className="option-button"
                      onClick={() => handleVote(poll.id, option.id)}
                      disabled={hasVoted}
                    >
                      <span className="option-text">{option.text}</span>
                      {hasVoted && (
                        <span className="option-percentage">{percentage}%</span>
                      )}
                    </button>
                    {hasVoted && (
                      <div
                        className="option-progress"
                        style={{ width: `${percentage}%` }}
                      />
                    )}
                  </div>
                )
              })}
            </div>
            {hasVoted && (
              <div className="total-votes">
                Total votes: {totalVotes}
              </div>
            )}
          </div>
        )
      })}

      <div className="add-poll-section">
        <h2>Create New Poll</h2>
        <div className="form-group">
          <label>Question</label>
          <input
            type="text"
            placeholder="Enter your question"
            value={newPollQuestion}
            onChange={(e) => setNewPollQuestion(e.target.value)}
          />
        </div>
        <div className="form-group">
          <label>Options</label>
          <div className="option-inputs">
            {newPollOptions.map((option, index) => (
              <div key={index} className="option-input-group">
                <input
                  type="text"
                  placeholder={`Option ${index + 1}`}
                  value={option}
                  onChange={(e) => handleOptionChange(index, e.target.value)}
                />
                {newPollOptions.length > 2 && (
                  <button
                    className="btn btn-remove"
                    onClick={() => handleRemoveOption(index)}
                  >
                    ✕
                  </button>
                )}
              </div>
            ))}
          </div>
          <button
            className="btn btn-add"
            onClick={handleAddOption}
            style={{ marginTop: '10px' }}
          >
            + Add Option
          </button>
        </div>
        <button
          className="btn btn-primary"
          onClick={handleCreatePoll}
          disabled={!newPollQuestion.trim() || newPollOptions.filter(o => o.trim()).length < 2}
        >
          Create Poll
        </button>
      </div>
    </div>
  )
}
