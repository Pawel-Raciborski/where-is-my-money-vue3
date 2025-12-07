import { supabase } from '../lib/supabase'

export function useGroupsStore() {
  const createGroup = async (groupName: string, ownerName: string) => {
    const id = generateId()

    const { error } = await supabase
      .from('groups')
      .insert({
        id,
        name: groupName,
        owner_name: ownerName,
        participants: [ownerName]
      })

    if (error) {
      console.error('Failed to create group:', error)
      throw error
    }

    return id
  }

  const getGroup = async (id: string) => {
    const { data: group, error: groupError } = await supabase
      .from('groups')
      .select('*')
      .eq('id', id)
      .maybeSingle()

    if (groupError) {
      console.error('Failed to fetch group:', groupError)
      return null
    }

    if (!group) {
      return null
    }

    const { data: expenses, error: expensesError } = await supabase
      .from('expenses')
      .select('*')
      .eq('group_id', id)
      .order('created_at', { ascending: false })

    if (expensesError) {
      console.error('Failed to fetch expenses:', expensesError)
      return null
    }

    return {
      id: group.id,
      name: group.name,
      ownerName: group.owner_name,
      participants: group.participants,
      expenses: expenses || [],
      createdAt: group.created_at
    }
  }

  const addParticipant = async (groupId: string, name: string) => {
    const { data: group, error: fetchError } = await supabase
      .from('groups')
      .select('participants')
      .eq('id', groupId)
      .maybeSingle()

    if (fetchError || !group) {
      console.error('Failed to fetch group:', fetchError)
      return
    }

    if (group.participants.includes(name)) {
      return
    }

    const { error } = await supabase
      .from('groups')
      .update({
        participants: [...group.participants, name]
      })
      .eq('id', groupId)

    if (error) {
      console.error('Failed to add participant:', error)
    }
  }

  const addExpense = async (groupId: string, expense: any) => {
    const newExpense = {
      id: generateId(),
      group_id: groupId,
      title: expense.title,
      amount: expense.amount,
      payer: expense.payer,
      participants: expense.participants
    }

    const { error } = await supabase
      .from('expenses')
      .insert(newExpense)

    if (error) {
      console.error('Failed to add expense:', error)
      throw error
    }

    return newExpense
  }

  const deleteExpense = async (groupId: string, expenseId: string) => {
    const { error } = await supabase
      .from('expenses')
      .delete()
      .eq('id', expenseId)
      .eq('group_id', groupId)

    if (error) {
      console.error('Failed to delete expense:', error)
    }
  }

  const resetGroup = async (groupId: string) => {
    const { error } = await supabase
      .from('expenses')
      .delete()
      .eq('group_id', groupId)

    if (error) {
      console.error('Failed to reset group:', error)
    }
  }

  const calculateBalance = (group: any) => {
    if (!group || !group.expenses || group.expenses.length === 0) {
      return { balances: {}, settlements: [] }
    }

    const balances: Record<string, number> = {}
    group.participants.forEach((p: string) => {
      balances[p] = 0
    })

    group.expenses.forEach((expense: any) => {
      const amount = parseFloat(expense.amount)
      const participantCount = expense.participants.length
      const sharePerPerson = amount / participantCount

      balances[expense.payer] += amount

      expense.participants.forEach((participant: string) => {
        balances[participant] -= sharePerPerson
      })
    })

    const settlements = calculateSettlements(balances)

    return { balances, settlements }
  }

  return {
    createGroup,
    getGroup,
    addParticipant,
    addExpense,
    deleteExpense,
    resetGroup,
    calculateBalance
  }
}

function generateId() {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15)
}

function calculateSettlements(balances: Record<string, number>) {
  const creditors: Array<{ person: string; amount: number }> = []
  const debtors: Array<{ person: string; amount: number }> = []

  Object.entries(balances).forEach(([person, balance]) => {
    if (balance > 0.01) {
      creditors.push({ person, amount: balance })
    } else if (balance < -0.01) {
      debtors.push({ person, amount: -balance })
    }
  })

  creditors.sort((a, b) => b.amount - a.amount)
  debtors.sort((a, b) => b.amount - a.amount)

  const settlements: Array<{ from: string; to: string; amount: number }> = []
  let i = 0
  let j = 0

  while (i < creditors.length && j < debtors.length) {
    const creditor = creditors[i]
    const debtor = debtors[j]
    const amount = Math.min(creditor.amount, debtor.amount)

    if (amount > 0.01) {
      settlements.push({
        from: debtor.person,
        to: creditor.person,
        amount: Math.round(amount * 100) / 100
      })
    }

    creditor.amount -= amount
    debtor.amount -= amount

    if (creditor.amount < 0.01) i++
    if (debtor.amount < 0.01) j++
  }

  return settlements
}
