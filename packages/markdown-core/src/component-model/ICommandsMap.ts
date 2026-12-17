import { IRootCommandItem } from "../commands";


export interface ICommandsMapRoot
{
	/**
	 * ルートコマンドアイテムを取得します。
	 * ルート自体はコマンドとして使用しません。
	 * 
	 * 複数のコマンド、または親コマンドを持ちます。
	 * 子は自身がコマンドである場合もあれば、孫を持つだけの空コマンド(アイコンは存在)である場合もあります。
	 */
	getCommandsMap(): IRootCommandItem
}
