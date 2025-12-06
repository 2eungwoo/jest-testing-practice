import "reflect-metadata";
import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { NotFoundException } from "@nestjs/common";
import { CreateUserDto, UpdateUserDto } from "../nest/user.dto";
import { User } from "../nest/user.entity";
import { UserRepository } from "../nest/user.repository";
import { UserService } from "../nest/user.service";
import { UserValidator } from "../nest/user.validator";

describe("[UserService] Jest only", () => {

  const createdUser = new User("1", "kim", "kim@naver.com");
  const dto = new CreateUserDto("kim", "kim@naver.com");

  let mockRepository: jest.Mocked<UserRepository>;
  let mockValidator: jest.Mocked<UserValidator>;
  let userService: UserService;

  beforeEach(() => {
    mockRepository = {
      create: jest.fn(),
      findById: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    mockValidator = {
      validateCreate: jest.fn(),
      validateUpdate: jest.fn(),
      ensureExists: jest.fn()
    };

    userService =
      new UserService(mockRepository, mockValidator);
  });

  test("dto를 전달하고 create user 성공", async () => {
    // given
    mockValidator.validateCreate.mockResolvedValue(undefined);
    mockRepository.create.mockResolvedValue(createdUser);

    // when
    const result = await userService.createUser(dto);

    // then
    expect(mockValidator.validateCreate).toHaveBeenCalledWith(dto); // validator.validate() 얘가 dto받아서 콜 됐는가
    expect(mockRepository.create).toHaveBeenCalledWith(dto); // repo.create() 얘가 dto 받아서 콜 됐는가
    expect(result).toStrictEqual({ // 이렇게 리턴 나왔는가
      id: createdUser.id,
      name: createdUser.name,
      email: createdUser.email
    })
  })

  test("createValidator에 안맞으면 예외 발생하고 repo.create 실행 스킵", async () => {
    // given
    const invalidDto = new CreateUserDto("", "not email");

    // when
    mockValidator.validateCreate.mockRejectedValue(new Error("name is required"));

    // then
    await expect(userService.createUser(invalidDto)).rejects.toThrow("name is required");
    expect(mockRepository.create).not.toHaveBeenCalled();
  })

  test("service.findOne 시, 없는 유저는 NotFoundException 발생", async () => {
    // given
    mockRepository.findById.mockResolvedValue(null);

    // when & then
    await expect(userService.findOne("no-id")).rejects.toThrow(NotFoundException);
  })

  test("service.findOne 성공", async () => {
    // when
    mockRepository.findById.mockResolvedValue(createdUser);
    const result = await userService.findOne(createdUser.id);

    // then
    expect(mockRepository.findById).toHaveBeenCalledWith(createdUser.id);
    expect(result).toStrictEqual({
      id: createdUser.id,
      name: createdUser.name,
      email: createdUser.email
    });
  });

  test("update 성공: validate -> ensureExists -> repo.update 순으로 실행", async () => {
    // given
    const updateDto = new UpdateUserDto("kim2");
    const updatedUser = new User("1", "kim2", "kim@naver.com");

    // when
    mockValidator.validateUpdate.mockResolvedValue(undefined);
    mockValidator.ensureExists.mockResolvedValue(undefined);
    mockRepository.update.mockResolvedValue(updatedUser);

    const result = await userService.update("1", updateDto);

    // then
    expect(mockValidator.validateUpdate).toHaveBeenCalledWith("1", updateDto);
    expect(mockValidator.ensureExists).toHaveBeenCalledWith("1");
    expect(mockRepository.update).toHaveBeenCalledWith("1", updateDto);
    expect(result).toStrictEqual({
      id: updatedUser.id,
      name: updatedUser.name,
      email: updatedUser.email
    });
  });

  test("update 실패: validateUpdate에서 에러 발생 시 repo.update 미호출", async () => {
    // given
    const updateDto = new UpdateUserDto("kim2");

    // when
    mockValidator.validateUpdate.mockRejectedValue(new Error("invalid update"));

    // then
    await expect(userService.update("1", updateDto)).rejects.toThrow("invalid update");
    expect(mockRepository.update).not.toHaveBeenCalled();
  });

  test("remove 성공: ensureExists 후 repo.delete 호출", async () => {
    // when
    mockValidator.ensureExists.mockResolvedValue(undefined);
    mockRepository.delete.mockResolvedValue(createdUser);

    const removedId = await userService.remove(createdUser.id);

    // then
    expect(mockValidator.ensureExists).toHaveBeenCalledWith(createdUser.id);
    expect(mockRepository.delete).toHaveBeenCalledWith(createdUser.id);
    expect(removedId).toBe(createdUser.id);
  });

  test("remove 실패: ensureExists 오류 시 repo.delete 미호출", async () => {
    // when
    mockValidator.ensureExists.mockRejectedValue(new Error("not found"));

    // then
    await expect(userService.remove("no-id")).rejects.toThrow("not found");
    expect(mockRepository.delete).not.toHaveBeenCalled();
  });
});
