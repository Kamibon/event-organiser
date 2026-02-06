import HttpStatusCodes from '@src/common/constants/HttpStatusCodes';
import {agent} from './support/agent'

//Users tests

describe('POST /api/users', () => {
  it('should return 201', async () => {
    const mockUser = {
      email: 'example1@domain.com',
      password: 'yourSecurePassword',
      role: 'USER'
    }

    const response = await agent
      .post('/api/users')
      .send(mockUser)

    expect(response.status).toBe(HttpStatusCodes.CREATED)
    expect(response.body.email).toBe(mockUser.email)
  })
})

describe('DELETE /api/users/:id', ()=>{
  it("shouldn't delete users with organized events", async () => {
    const id = 'some-id'

    const response = await agent.delete('/api/users/' + id)

    expect(response.status).toBe(HttpStatusCodes.FORBIDDEN)
  })
})
